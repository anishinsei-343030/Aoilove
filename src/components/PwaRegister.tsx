"use client"

import { useEffect } from "react"

export function PwaRegister() {
  useEffect(() => {
    // Never register the production service worker in dev — it caches stale dev chunks.
    if (process.env.NODE_ENV !== "production") return
    if (!("serviceWorker" in navigator)) return

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Registration failure should never break the site.
    })
  }, [])

  return null
}
