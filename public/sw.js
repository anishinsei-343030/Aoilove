const CACHE = "for-aoi-v6"
const ROUTES = ["/", "/timeline", "/gallery", "/letter", "/wishes", "/manage", "/finale", "/manage/"]
const ORIGIN = self.location.origin

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.allSettled(ROUTES.map((route) => cache.add(route)))
    )
  )
  self.skipWaiting()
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

async function findInAnyCache(request) {
  const keys = await caches.keys()
  for (const key of keys) {
    const cache = await caches.open(key)
    const hit = await cache.match(request)
    if (hit) return hit
  }
  return undefined
}

async function navigate(request) {
  try {
    const fresh = await fetch(request)
    if (fresh.ok) {
      const cache = await caches.open(CACHE)
      void cache.put(request, fresh.clone())
    }
    return fresh
  } catch {
    const cached = await findInAnyCache(request)
    if (cached) return cached
    const root = await findInAnyCache("/")
    if (root) return root
    return fetch(request)
  }
}

async function asset(request) {
  const cached = await findInAnyCache(request)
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