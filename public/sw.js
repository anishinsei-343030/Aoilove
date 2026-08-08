const CACHE = "for-aoi-v5"
const ROUTES = ["/", "/timeline", "/gallery", "/letter", "/wishes", "/manage", "/finale", "/manage/"]
const ORIGIN = self.location.origin

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ROUTES)).catch(() => undefined))
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .catch(() => undefined)
  )
})

self.addEventListener("fetch", (event) => {
  const request = event.request
  if (request.method !== "GET") return
  if (!request.url.startsWith(ORIGIN)) return

  if (request.mode === "navigate") {
    event.respondWith(navigate(request))
    return
  }

  event.respondWith(asset(request))
})

async function navigate(request) {
  try {
    const fresh = await fetch(request)
    if (fresh.ok) {
      const cache = await caches.open(CACHE)
      void cache.put(request, fresh.clone())
    }
    return fresh
  } catch {
    const cached = await caches.match(request)
    if (cached) return cached
    const root = await caches.match("/")
    if (root) return root
    return Response.error()
  }
}

async function asset(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  try {
    const fresh = await fetch(request)
    if (fresh.ok) {
      const cache = await caches.open(CACHE)
      void cache.put(request, fresh.clone())
    }
    return fresh
  } catch {
    return Response.error()
  }
}