const cacheName = 'folio-shell-v1'
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.add('/'))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.mode !== 'navigate' || new URL(request.url).pathname !== '/') return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      try {
        const page = await fetch(request)
        if (page.ok && page.headers.get('content-type')?.includes('text/html'))
          await cache.put('/', page.clone())
        return page
      } catch {
        return cache.match('/')
      }
    })(),
  )
})
