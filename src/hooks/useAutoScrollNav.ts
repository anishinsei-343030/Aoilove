'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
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

const PULL_THRESHOLD = 200
const WHEEL_EDGE = 10
const WHEEL_ACCUM_THRESHOLD = 150

export function useAutoScrollNav() {
  const router = useRouter()
  const currentStage = useStore((s) => s.currentStage)
  const setStage = useStore((s) => s.setStage)
  const letterRevealed = useStore((s) => s.letterRevealed)
  const completedStages = useStore((s) => s.completedStages)
  const cooldownRef = useRef(false)
  const [dir, setDir] = useState<'up' | 'down' | null>(null)
  const [progress, setProgress] = useState(0)
  const wheelAccumulatorRef = useRef(0)

  const indicatorRef = useRef({ dir: null as typeof dir, progress: 0 })
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const updateIndicator = (d: typeof dir, p: number) => {
    indicatorRef.current = { dir: d, progress: p }
    setDir(d)
    setProgress(p)
    if (d !== null && resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = undefined
    }
  }

  const navigate = useCallback((targetStage: number) => {
    if (targetStage < 0 || targetStage >= stages.length) return
    cooldownRef.current = true
    setStage(targetStage)
    router.push(stages[targetStage].href)
    setTimeout(() => { cooldownRef.current = false }, 2000)
  }, [router, setStage])

  const isGated = useCallback((stageIndex: number, direction: 'up' | 'down'): boolean => {
    if (stageIndex === 3 && direction === 'down' && !letterRevealed) return true
    if (stageIndex === 4 && direction === 'down' && !completedStages.includes(4)) return true
    return false
  }, [letterRevealed, completedStages])

  const resetIndicator = useCallback(() => {
    setProgress(0)
    indicatorRef.current.progress = 0
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current)
    resetTimeoutRef.current = setTimeout(() => {
      updateIndicator(null, 0)
    }, 400)
  }, [])

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    let touchStartY = 0

    const onTouchStart = (e: TouchEvent) => {
      if (cooldownRef.current) return
      touchStartY = e.touches[0].clientY
    }

    const onTouchMove = (e: TouchEvent) => {
      if (cooldownRef.current) return

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      const atBottom = scrollTop + winHeight >= docHeight - 1
      const atTop = scrollTop <= 1

      if (!atBottom && !atTop) return

      const delta = touchStartY - e.touches[0].clientY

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
      if (cooldownRef.current || e.deltaY === 0) return

      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight
      const winHeight = window.innerHeight
      const distFromBottom = docHeight - (scrollTop + winHeight)
      const distFromTop = scrollTop
      const atEdge = distFromBottom <= WHEEL_EDGE || distFromTop <= WHEEL_EDGE

      if (!atEdge) {
        if (wheelAccumulatorRef.current !== 0) {
          wheelAccumulatorRef.current = 0
          if (indicatorRef.current.dir !== null) resetIndicator()
        }
        return
      }

      if (distFromBottom <= WHEEL_EDGE && e.deltaY > 0 && currentStage < stages.length - 1) {
        if (isGated(currentStage, 'down')) return
        wheelAccumulatorRef.current += e.deltaY
        const p = Math.min(1, wheelAccumulatorRef.current / WHEEL_ACCUM_THRESHOLD)
        updateIndicator('down', p)
        if (p >= 1) {
          wheelAccumulatorRef.current = 0
          navigate(currentStage + 1)
        }
        return
      }

      if (distFromTop <= WHEEL_EDGE && e.deltaY < 0 && currentStage > 0) {
        wheelAccumulatorRef.current += Math.abs(e.deltaY)
        const p = Math.min(1, wheelAccumulatorRef.current / WHEEL_ACCUM_THRESHOLD)
        updateIndicator('up', p)
        if (p >= 1) {
          wheelAccumulatorRef.current = 0
          navigate(currentStage - 1)
        }
        return
      }
    }

    document.body.style.overscrollBehavior = 'none'

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })

    return () => {
      document.body.style.overscrollBehavior = ''
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('wheel', onWheel)
    }
  }, [currentStage, navigate, isGated, resetIndicator])

  return { dir, progress }
}
