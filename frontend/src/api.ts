// The API origin is public configuration; the household key is entered at runtime.
const base = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://bimi-backend.onrender.com')).replace(/\/$/, '')
const cacheName = 'bimi-session-snapshot-v1:' + base
const session = () => { try { return sessionStorage } catch { return undefined } }
export const getKey = () => session()?.getItem('bimi-household-key') || ''
export const clearSnapshot = () => { try { session()?.removeItem(cacheName) } catch { /* storage unavailable */ } }
export const setKey = (key: string) => {
  if (getKey() !== key) clearSnapshot()
  session()?.setItem('bimi-household-key', key)
}
type Cached<T> = { timestamp: number; snapshot: T }
export function readSnapshot<T>(): Cached<T> | null {
  if (!getKey()) return null
  try {
    const cached = JSON.parse(session()?.getItem(cacheName) || 'null') as Cached<T> | null
    if (!cached || Date.now() - cached.timestamp > 12 * 60 * 60 * 1000 || !cached.snapshot) { clearSnapshot(); return null }
    return cached
  } catch { clearSnapshot(); return null }
}
export function cacheSnapshot<T extends { moods: unknown }>(snapshot: T) {
  if (!getKey()) return
  try {
    // Session-only, never store mood check-ins or notes. No service worker
    // or persistent API cache; data is read-only until revalidated.
    session()?.setItem(cacheName, JSON.stringify({ timestamp: Date.now(), snapshot: { ...snapshot, moods: {} } }))
  } catch { /* storage quota or privacy mode: app still works */ }
}
export class ApiError extends Error { constructor(public status: number, message: string) { super(message) } }

let warmPromise: Promise<unknown> | undefined
export function warmBackend() {
  // Wake on actual app use, not periodic traffic or a third-party uptime bot.
  if (base.startsWith('/')) return
  warmPromise ??= fetch(base + '/healthz', { method: 'GET', cache: 'no-store', signal: AbortSignal.timeout(85000) }).catch(() => undefined)
}
export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  // Bounded wait. Render documents approx one minute for free-service spin-up.
  const deadline = Date.now() + 90000
  let attempts = 0
  while (true) {
    try {
      const response = await fetch(base + '/v2' + path, { method, cache: 'no-store', signal: AbortSignal.timeout(Math.max(1, deadline - Date.now())), headers: {
        'X-Household-Key': getKey(), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
      const isJson = response.headers.get('content-type')?.includes('application/json')
      if (response.ok && isJson) return await response.json() as T
      const payload = isJson ? await response.json().catch(() => ({})) : {}
      if (response.status === 401 || response.status === 403) clearSnapshot()
      if (method === 'GET' && !isJson && [200,502,503,504].includes(response.status) && ++attempts < 16 && Date.now() + 5000 < deadline) {
        await new Promise(resolve => setTimeout(resolve, 5000)); continue
      }
      throw new ApiError(response.status, typeof payload.detail === 'string' ? payload.detail : 'Could not connect to the household server. Try again.')
    } catch (error) {
      if (error instanceof ApiError) throw error
      if (method === 'GET' && (typeof navigator === 'undefined' || navigator.onLine) && ++attempts < 16 && Date.now() + 5000 < deadline) {
        await new Promise(resolve => setTimeout(resolve, 5000)); continue
      }
      throw new ApiError(0, method === 'GET' ? 'Connection timed out or is offline. Try again.' : 'Save could not be confirmed. Refresh before retrying.')
    }
  }
}
