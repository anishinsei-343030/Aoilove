const CACHE = "for-aoi-v2"
const ROUTES = ["/", "/timeline", "/gallery", "/letter", "/wishes", "/finale"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(ROUTES)
      for (const route of ROUTES) {
        const res = await cache.match(route)
        if (!res) continue
        const html = await res.text()
        const urls = []
        const re = /(?:src|href)=["']([^"']+\.(?:js|css|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|mp3|wav|ogg))["']/gi
        let m
        while ((m = re.exec(html))) {
          const url = m[1]
          if (url.startsWith("/") && !url.startsWith("//")) urls.push(url)
        }
        if (urls.length) await cache.addAll(urls)
      }
    })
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
        caches.open(CACHE).then((cache) => cache.put(event.request, res.clone()))
        return res
      })
      return cached || fetched
    })
  )
})
