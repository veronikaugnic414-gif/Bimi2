// The API origin is public configuration; the household key is entered at runtime.
const base = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : 'https://bimi-backend.onrender.com')).replace(/\/$/, '')
export const getKey = () => sessionStorage.getItem('bimi-household-key') || ''
export const setKey = (key: string) => sessionStorage.setItem('bimi-household-key', key)
export class ApiError extends Error { constructor(public status: number, message: string) { super(message) } }
export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(base + '/v2' + path, { method, cache: 'no-store', headers: {
    'Content-Type': 'application/json', 'X-Household-Key': getKey(),
  }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new ApiError(response.status, typeof payload.detail === 'string' ? payload.detail : 'Could not save or load household data.')
  }
  return response.json() as Promise<T>
}
