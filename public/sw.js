const CACHE = "for-aoi-v7"
const ROUTES = ["/", "/timeline", "/gallery", "/letter", "/wishes", "/manage", "/finale", "/manage/"]
const ORIGIN = self.location.origin

const DIAG_URL = "https://qvrwpaftxwnyntoseldk.supabase.co/rest/v1/diagnostics"
const DIAG_KEY = "sb_publishable_44GhWrvuNVkPCkYMG8rYhg_7GpyX8KH"

function diag(kind, note) {
  fetch(DIAG_URL, {
    method: "POST",
    headers: {
      apikey: DIAG_KEY,
      Authorization: "Bearer " + DIAG_KEY,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({ kind, note, sw: CACHE }),
  }).catch(function () {})
}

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
    if (cached) {
      diag("nav-fail", "served-cached " + request.url)
      return cached
    }
    const root = await findInAnyCache("/")
    if (root) {
      diag("nav-fail", "served-root " + request.url)
      return root
    }
    diag("nav-fail", "nothing-cached " + request.url)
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