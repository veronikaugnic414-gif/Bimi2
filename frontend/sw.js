// Cache only the static app shell. Household API responses and access keys
// never enter Cache Storage. Build injects exact versioned assets.
const CACHE = 'bimi-static-__BUILD_ID__'
const PRECACHE = __PRECACHE__
const shell = new URL('./index.html', self.registration.scope).href
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE)
  await cache.addAll(PRECACHE.map(path => new Request(new URL(path, self.registration.scope).href, { cache: 'reload' })))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(key => (key.startsWith('bimi-') || key === 'household-v2') && key !== CACHE).map(key => caches.delete(key)))
  await self.clients.claim()
})()))
// Ask the static host for its current HTML rather than pinning the device to an old
// app shell. Keep an offline copy and bound the wait on a slow connection.
async function currentShell(request) {
  const network = fetch(request, { cache: 'no-cache' })
    .then(response => response.ok ? response : undefined)
    .catch(() => undefined)
  const cached = await caches.open(CACHE).then(cache => cache.match(shell)).catch(() => undefined)
  if (!cached) return (await network) || Response.error()
  let timeout
  try {
    const fresh = await Promise.race([network, new Promise(resolve => { timeout = setTimeout(() => resolve(undefined), 1500) })])
    return fresh || cached
  } finally {
    clearTimeout(timeout)
  }
}
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return
  if (event.request.mode === 'navigate' && !url.pathname.includes('/api/')) {
    // The backend is not involved in this HTML check.
    event.respondWith(currentShell(event.request))
    return
  }
  if (!/\/(assets|icons)\//.test(url.pathname)) return
  event.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(event.request)
    if (hit) return hit
    const response = await fetch(event.request)
    // Store only the versioned food illustrations on first use, not API data.
    if (response.ok && /\/(assets)\/(fridge|extra|recipes|home-recipes|wrap-recipes|grain-recipes|full-meals|world-recipes)-[^/]+\.webp$/.test(url.pathname)) {
      try { await cache.put(event.request, response.clone()) } catch { /* image remains usable if storage is full */ }
    }
    return response
  }))
})

