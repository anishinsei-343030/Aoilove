const CACHE = "for-aoi-v3"
const ROUTES = ["/", "/timeline", "/gallery", "/letter", "/wishes", "/finale"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ROUTES))
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  )
})

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request).then((res) => {
        if (res.ok) {
          caches.open(CACHE).then((cache) => cache.put(event.request, res.clone()))
        }
        return res
      })
      return cached || fetched
    })
  )
})
