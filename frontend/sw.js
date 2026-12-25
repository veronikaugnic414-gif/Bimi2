// Cache only the static app shell. Household API responses and access keys
// never enter Cache Storage. Build injects exact versioned assets.
const CACHE = 'bimi-static-__BUILD_ID__'
const PRECACHE = __PRECACHE__
const shell = new URL('./index.html', self.registration.scope).href
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE)
  await cache.addAll(PRECACHE.map(path => new URL(path, self.registration.scope).href))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(key => (key.startsWith('bimi-') || key === 'household-v2') && key !== CACHE).map(key => caches.delete(key)))
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return
  if (event.request.mode === 'navigate' && !url.pathname.includes('/api/')) {
    // Instant cached shell. Background update is handled by the next service worker.
    event.respondWith(caches.open(CACHE).then(cache => cache.match(shell)).then(hit => hit || fetch(event.request)))
    return
  }
  if (!/\/(assets|icons)\//.test(url.pathname)) return
  event.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(event.request)
    if (hit) return hit
    const response = await fetch(event.request)
    // Store only the versioned food illustrations on first use, not API data.
    if (response.ok && /\/(assets)\/(fridge|extra|recipes)-[^/]+\.webp$/.test(url.pathname)) {
      try { await cache.put(event.request, response.clone()) } catch { /* image remains usable if storage is full */ }
    }
    return response
  }))
})
