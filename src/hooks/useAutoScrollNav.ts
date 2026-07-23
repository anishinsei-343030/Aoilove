'use client'

import { useEffect, useRef } from 'react'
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

export function useAutoScrollNav() {
  const router = useRouter()
  const currentStage = useStore((s) => s.currentStage)
  const setStage = useStore((s) => s.setStage)
  const letterRevealed = useStore((s) => s.letterRevealed)
  const completedStages = useStore((s) => s.completedStages)
  const cooldownRef = useRef(false)

  useEffect(() => {
    const handleScroll = () => {
      if (cooldownRef.current) return

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      const scrollBottom = scrollTop + winHeight

      if (docHeight - scrollBottom < 100 && currentStage > 0 && currentStage < stages.length - 1) {
        if (currentStage === 3 && !letterRevealed) return
        if (currentStage === 4 && !completedStages.includes(4)) return

        cooldownRef.current = true
        setStage(currentStage + 1)
        router.push(stages[currentStage + 1].href)
        setTimeout(() => { cooldownRef.current = false }, 2000)
        return
      }

      if (scrollTop < 30 && currentStage > 0) {
        cooldownRef.current = true
        setStage(currentStage - 1)
        router.push(stages[currentStage - 1].href)
        setTimeout(() => { cooldownRef.current = false }, 2000)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [currentStage, router, setStage, letterRevealed, completedStages])
}
