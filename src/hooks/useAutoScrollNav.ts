'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/store/useStore'

const stages = [
  { label: 'Home', href: '/' },
  { label: 'Story', href: '/timeline' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Letter', href: '/letter' },
  { label: 'Wishes', href: '/wishes' },
  { label: 'Finale', href: '/finale' },
]

const DOWN_ZONE = 200
const UP_ZONE = 80

export function useAutoScrollNav() {
  const router = useRouter()
  const currentStage = useStore((s) => s.currentStage)
  const setStage = useStore((s) => s.setStage)
  const letterRevealed = useStore((s) => s.letterRevealed)
  const completedStages = useStore((s) => s.completedStages)
  const cooldownRef = useRef(false)
  const [dir, setDir] = useState<'up' | 'down' | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      if (cooldownRef.current) return

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      const scrollBottom = scrollTop + winHeight
      const distFromBottom = docHeight - scrollBottom
      const distFromTop = scrollTop

      if (distFromBottom < DOWN_ZONE && currentStage > 0 && currentStage < stages.length - 1) {
        if (currentStage === 3 && !letterRevealed) { setDir(null); setProgress(0); return }
        if (currentStage === 4 && !completedStages.includes(4)) { setDir(null); setProgress(0); return }

        const p = Math.max(0, Math.min(1, (DOWN_ZONE - distFromBottom) / DOWN_ZONE))
        setDir('down')
        setProgress(p)

        if (p >= 1) {
          cooldownRef.current = true
          setStage(currentStage + 1)
          router.push(stages[currentStage + 1].href)
          setTimeout(() => { cooldownRef.current = false }, 2000)
        }
        return
      }

      if (distFromTop < UP_ZONE && currentStage > 0) {
        const p = Math.max(0, Math.min(1, (UP_ZONE - distFromTop) / UP_ZONE))
        setDir('up')
        setProgress(p)

        if (p >= 1) {
          cooldownRef.current = true
          setStage(currentStage - 1)
          router.push(stages[currentStage - 1].href)
          setTimeout(() => { cooldownRef.current = false }, 2000)
        }
        return
      }

      setDir(null)
      setProgress(0)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [currentStage, router, setStage, letterRevealed, completedStages])

  return { dir, progress }
}
