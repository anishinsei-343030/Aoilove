'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useStore } from '@/store/useStore'
import { stages, normalizePath } from '@/lib/navigation'
import { isStageGated } from '@/lib/stageGating'

const PULL_THRESHOLD = 200
const ARM_MIN = 24

export function useAutoScrollNav() {
  const router = useRouter()
  const pathname = usePathname()
  const currentStage = useStore((s) => s.currentStage)
  const setStage = useStore((s) => s.setStage)
  const letterRevealed = useStore((s) => s.letterRevealed)
  const completedStages = useStore((s) => s.completedStages)
  const cooldownRef = useRef(false)
  const cooldownTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [dir, setDir] = useState<'up' | 'down' | null>(null)
  const [progress, setProgress] = useState(0)

  const indicatorRef = useRef({ dir: null as typeof dir, progress: 0 })
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Keep store stage in sync with the actual route (trailingSlash: true in next.config).
  useEffect(() => {
    const index = stages.findIndex((s) => s.href === normalizePath(pathname))
    if (index >= 0) setStage(index)
  }, [pathname, setStage])

  const updateIndicator = useCallback((d: typeof dir, p: number) => {
    indicatorRef.current = { dir: d, progress: p }
    setDir(d)
    setProgress(p)
    if (d !== null && resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = undefined
    }
  }, [])

  const navigate = useCallback((targetStage: number) => {
    if (targetStage < 0 || targetStage >= stages.length) return
    cooldownRef.current = true
    setStage(targetStage)
    router.push(stages[targetStage].href)
    if (cooldownTimeoutRef.current) clearTimeout(cooldownTimeoutRef.current)
    cooldownTimeoutRef.current = setTimeout(() => {
      cooldownTimeoutRef.current = undefined
      cooldownRef.current = false
    }, 2000)
  }, [router, setStage])

  const isGated = useCallback(
    (stageIndex: number, direction: 'up' | 'down'): boolean =>
      isStageGated(stageIndex, direction, letterRevealed, completedStages.includes(4)),
    [letterRevealed, completedStages]
  )

  const resetIndicator = useCallback(() => {
    setProgress(0)
    indicatorRef.current.progress = 0
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current)
    resetTimeoutRef.current = setTimeout(() => {
      updateIndicator(null, 0)
    }, 400)
  }, [updateIndicator])

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current)
      if (cooldownTimeoutRef.current) clearTimeout(cooldownTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    let touchStartY = 0
    let touchStartedOnCanvas = false

    const onTouchStart = (e: TouchEvent) => {
      if (cooldownRef.current) return
      touchStartY = e.touches[0].clientY
      const target = e.target as Element | null
      touchStartedOnCanvas = target !== null && target.closest('canvas') !== null
    }

    const onTouchMove = (e: TouchEvent) => {
      if (cooldownRef.current || touchStartedOnCanvas) return

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      const atBottom = scrollTop + winHeight >= docHeight - 1
      const atTop = scrollTop <= 1

      if (!atBottom && !atTop) return

      const delta = touchStartY - e.touches[0].clientY

      if (Math.abs(delta) < ARM_MIN) {
        if (indicatorRef.current.dir !== null) resetIndicator()
        return
      }

      if (atBottom && delta > 0 && currentStage < stages.length - 1) {
        if (isGated(currentStage, 'down')) return
        e.preventDefault()
        const p = Math.min(1, delta / PULL_THRESHOLD)
        updateIndicator('down', p)
        return
      }

      if (atTop && delta < 0 && currentStage > 0) {
        e.preventDefault()
        const p = Math.min(1, -delta / PULL_THRESHOLD)
        updateIndicator('up', p)
        return
      }

      if (indicatorRef.current.dir !== null) resetIndicator()
    }

    const onTouchEnd = () => {
      if (cooldownRef.current) return
      const { dir: d, progress: p } = indicatorRef.current
      if (d === null) return

      if (p >= 1) {
        if (d === 'down') navigate(currentStage + 1)
        else navigate(currentStage - 1)
      } else {
        resetIndicator()
      }
    }

    const onWheel = (e: WheelEvent) => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      const atBottom = scrollTop + winHeight >= docHeight - 1
      const atTop = scrollTop <= 0
      if ((atBottom && e.deltaY > 0) || (atTop && e.deltaY < 0)) {
        e.preventDefault()
      }
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('wheel', onWheel)
    }
  }, [currentStage, navigate, isGated, resetIndicator, updateIndicator])

  return { dir, progress }
}
