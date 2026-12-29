const CACHE = "for-aoi-v8"
// trailingSlash: true in next.config.ts -> offline routes must use trailing slashes too.
const ROUTES = ["/", "/timeline/", "/gallery/", "/letter/", "/wishes/", "/finale/", "/manage/"]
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

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener("fetch", (event) => {
  const request = event.request
  if (request.method !== "GET") return
  if (!request.url.startsWith(ORIGIN)) return

  const url = new URL(request.url)
  // Never intercept media streams (Range / 206 partial responses cannot be put in Cache API)
  // and never cache sw.js itself.
  if (request.headers.has("range") || url.pathname.startsWith("/music/") || url.pathname === "/sw.js") {
    return
  }

  if (request.mode === "navigate") {
    event.respondWith(navigate(request))
    return
  }

  event.respondWith(asset(request, event))
})

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      controller.abort()
      reject(new Error("timeout"))
    }, ms)
    fetch(request, { signal: controller.signal })
      .then((res) => {
        clearTimeout(timer)
        resolve(res)
      })
      .catch((err) => {
        clearTimeout(timer)
        reject(err)
      })
  })
}

function cacheable(response) {
  return response && response.ok && response.status === 200 && response.type === "basic"
}

async function navigate(request) {
  const cache = await caches.open(CACHE)
  try {
    const fresh = await fetchWithTimeout(request, 4500)
    if (cacheable(fresh)) {
      cache.put(request, fresh.clone()).catch(function () {})
    }
    return fresh
  } catch {
    const url = new URL(request.url)
    const candidates = [request]
    if (!url.pathname.endsWith("/")) {
      candidates.push(new URL(url.pathname + "/", ORIGIN).href)
    }
    for (const key of candidates) {
      const hit = await cache.match(key, { ignoreSearch: true })
      if (hit) {
        diag("nav-fail", "served-cached " + request.url)
        return hit
      }
    }
    const root = await cache.match("/", { ignoreSearch: true })
    if (root) {
      diag("nav-fail", "served-root " + request.url)
      return root
    }
    return new Response("Offline", { status: 503, statusText: "Offline" })
  }
}

// Stale-while-revalidate: instant from cache, and refreshes the cache in the background
// so replaced photos/logos never stay stale forever.
async function asset(request, event) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request)

  const networkUpdate = fetch(request)
    .then((fresh) => {
      if (cacheable(fresh)) {
        return cache.put(request, fresh.clone()).then(() => fresh)
      }
      return fresh
    })
    .catch(() => null)

  if (cached) {
    event.waitUntil(networkUpdate)
    return cached
  }

  const fresh = await networkUpdate
  return fresh || Response.error()
}
