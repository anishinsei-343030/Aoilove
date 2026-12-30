'use client'

import { useEffect, useState } from 'react'
import { APP_VERSION, GITHUB_LATEST_API_URL, GITHUB_RELEASES_URL, isVersionNewer } from '@/lib/appUpdate'

const DISMISS_KEY = 'aoi_update_dismissed_v1'

export function UpdatePrompt() {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const run = async () => {
      try {
        if (sessionStorage.getItem(DISMISS_KEY) === '1') return
      } catch {}
      try {
        const res = await fetch(GITHUB_LATEST_API_URL, {
          headers: { Accept: 'application/vnd.github+json' },
          cache: 'no-store',
        })
        if (!res.ok) return
        const data = (await res.json()) as { tag_name?: string; html_url?: string }
        const latest = typeof data.tag_name === 'string' ? data.tag_name : ''
        if (!latest || !isVersionNewer(latest, APP_VERSION)) return
        if (!active) return
        setUrl(typeof data.html_url === 'string' && data.html_url ? data.html_url : GITHUB_RELEASES_URL)
      } catch {
        // silent background check
      }
    }
    void run()
    return () => { active = false }
  }, [])

  if (!url) return null

  const dismiss = () => {
    try { sessionStorage.setItem(DISMISS_KEY, '1') } catch {}
    setUrl(null)
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border border-starlight/30 bg-[#1a1020]/90 px-4 py-3 text-center shadow-lg backdrop-blur">
      <p className="font-heading text-starlight text-sm">A new chapter is waiting.</p>
      <div className="mt-2 flex items-center justify-center gap-3">
        <a href={url} target="_blank" rel="noreferrer" className="rounded-lg bg-starlight/20 border border-starlight/40 px-3 py-1.5 text-xs text-starlight hover:bg-starlight/30 transition-colors">
          Open the next chapter
        </a>
        <button type="button" onClick={dismiss} className="text-xs text-text-primary/45 hover:text-text-primary/70 transition-colors">
          Not now
        </button>
      </div>
    </div>
  )
}
