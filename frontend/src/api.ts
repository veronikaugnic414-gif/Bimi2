// The API origin is public configuration; the household key is entered at runtime.
const base = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://bimi-backend.onrender.com')).replace(/\/$/, '')
const cacheName = 'bimi-session-snapshot-v1:' + base
const session = () => { try { return sessionStorage } catch { return undefined } }
const persistent = () => { try { return localStorage } catch { return undefined } }
const deviceName = 'bimi-device-token-v1:' + base
const homeName = 'bimi-household-meta-v1:' + base
const keyName = 'bimi-household-key'
const getRawKey = () => { try { return session()?.getItem(keyName) || '' } catch { return '' } }
const storedDeviceToken = () => {
  try { return persistent()?.getItem(deviceName) || session()?.getItem(deviceName) || '' }
  catch { try { return session()?.getItem(deviceName) || '' } catch { return '' } }
}
// Pin the credential to this tab. Another tab changing homes must never
// cause an in-flight mutation to use the new home's token.
let activeDevice = storedDeviceToken()
const getDeviceToken = () => activeDevice
export const getKey = () => getDeviceToken() || getRawKey()
if (typeof window !== 'undefined') window.addEventListener('storage', event => {
  if (event.key === deviceName || event.key === null) {
    if (storedDeviceToken() === activeDevice) return
    clearSnapshot()
    try { session()?.removeItem(deviceName); session()?.removeItem(keyName); session()?.removeItem('bimi-profile') } catch {}
    location.hash = 'login'
    location.reload()
  }
})
export const clearSnapshot = () => { try { session()?.removeItem(cacheName) } catch { /* storage unavailable */ } }
export const clearCredentials = () => {
  clearSnapshot()
  activeDevice = ''
  try { persistent()?.removeItem(deviceName); persistent()?.removeItem(homeName) } catch { /* storage unavailable */ }
  try { session()?.removeItem(deviceName); session()?.removeItem(keyName) } catch { /* storage unavailable */ }
}
export const setKey = (key: string) => {
  clearCredentials()
  session()?.setItem(keyName, key)
}
function rememberDevice(token: string) {
  if (!token) return
  activeDevice = token
  // Local storage holds a revocable-by-key-rotation bearer token, not the password.
  try {
    const storage = persistent()
    if (!storage) throw new Error('persistent storage unavailable')
    storage.setItem(deviceName, token)
  } catch {
    try { session()?.setItem(deviceName, token) } catch { return }
  }
  try { session()?.removeItem(keyName) } catch { /* storage unavailable */ }
}
// Only remember profile labels and feature flags, never household records.
export function readRememberedHousehold<T>(): T | null {
  const token = getDeviceToken()
  if (!token) return null
  try {
    const saved = JSON.parse(persistent()?.getItem(homeName) || 'null')
    return saved?.token === token ? saved.household as T : null
  } catch { return null }
}
export function rememberHousehold<T>(household: T) {
  const token = getDeviceToken()
  if (!token) return
  try { persistent()?.setItem(homeName, JSON.stringify({token, household})) } catch {}
}
type Cached<T> = { timestamp: number; snapshot: T; credential: string }
export function readSnapshot<T>(): Cached<T> | null {
  if (!getKey()) return null
  try {
    const cached = JSON.parse(session()?.getItem(cacheName) || 'null') as Cached<T> | null
    if (!cached || cached.credential !== getKey() || Date.now() - cached.timestamp > 12 * 60 * 60 * 1000 || !cached.snapshot) { clearSnapshot(); return null }
    return cached
  } catch { clearSnapshot(); return null }
}
export function cacheSnapshot<T extends { moods: unknown }>(snapshot: T) {
  if (!getKey()) return
  try {
    // Session-only, never store mood check-ins or notes. No service worker
    // or persistent API cache; data is read-only until revalidated.
    session()?.setItem(cacheName, JSON.stringify({ timestamp: Date.now(), credential: getKey(), snapshot: { ...snapshot, moods: {} } }))
  } catch { /* storage quota or privacy mode: app still works */ }
}
export class ApiError extends Error { constructor(public status: number, message: string) { super(message) } }

// Compatible with older Safari/PWA versions that lack AbortSignal.timeout.
function boundedFetch(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  return fetch(url, {...init, signal: controller.signal}).finally(() => clearTimeout(timer))
}

let warmPromise: Promise<unknown> | undefined
export function warmBackend() {
  // Wake on actual app use, not periodic traffic or a third-party uptime bot.
  if (base.startsWith('/')) return
  warmPromise ??= boundedFetch(base + '/healthz', { method: 'GET', cache: 'no-store' }, 85000).catch(() => undefined)
}
export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  // Bounded wait. Render documents approx one minute for free-service spin-up.
  const deadline = Date.now() + 90000
  let attempts = 0
  const device = getDeviceToken(), raw = device ? '' : getRawKey()
  const used = device || raw
  while (true) {
    try {
      const response = await boundedFetch(base + '/v2' + path, { method, cache: 'no-store', headers: {
        ...(device ? { 'X-Household-Token': device } : { 'X-Household-Key': raw }), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }, Math.max(1, deadline - Date.now()))
      const isJson = response.headers.get('content-type')?.includes('application/json')
      if (response.ok && isJson) {
        const result = await response.json() as T
        if (raw && getKey() === used && method === 'GET' && (path.startsWith('/state?') || path === '/session')) {
          const token = response.headers.get('X-Bimi-Device-Token')
          if (token) rememberDevice(token)
        }
        return result
      }
      const payload = isJson ? await response.json().catch(() => ({})) : {}
      if ((response.status === 401 || response.status === 403) && getKey() === used) clearCredentials()
      if (method === 'GET' && !isJson && [200,502,503,504].includes(response.status) && ++attempts < 16 && Date.now() + 5000 < deadline) {
        await new Promise(resolve => setTimeout(resolve, 5000)); continue
      }
      throw new ApiError(response.status, typeof payload.detail === 'string' ? payload.detail : 'Could not connect to the household server. Try again.')
    } catch (error) {
      if (error instanceof ApiError) throw error
      if (method === 'GET' && (typeof navigator === 'undefined' || navigator.onLine) && ++attempts < 16 && Date.now() + 5000 < deadline) {
        await new Promise(resolve => setTimeout(resolve, 5000)); continue
      }
      throw new ApiError(0, method === 'GET' ? 'Could not reach the server in time. Try again without re-entering your key.' : 'Save could not be confirmed. Refresh before retrying.')
    }
  }
}
