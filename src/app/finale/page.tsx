'use client'

import { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { motion, AnimatePresence } from 'framer-motion'
import { FlowerAnimation } from '@/components/FlowerAnimation'
import { StageNavigation } from '@/components/StageNavigation'
import { CandleBlow } from '@/components/CandleBlow'
import { FinaleCertificate } from '@/components/FinaleCertificate'
import { SakuraPetals } from '@/components/SakuraPetals'
import { FloatingButterflies } from '@/components/FloatingButterflies'
import { FloatingFish } from '@/components/FloatingFish'
import { FloatingFlowers } from '@/components/FloatingFlowers'
import { FloatingPets } from '@/components/FloatingPets'
import { FloatingBalloons } from '@/components/FloatingBalloons'
import { useStore } from '@/store/useStore'
import { useAutoScrollNav } from '@/hooks/useAutoScrollNav'
import { ScrollIndicator } from '@/components/ScrollIndicator'
import { certificateName, finalMessages, giftMessages } from '@/lib/messages'
import { celebrate } from '@/lib/celebrate'
import { FINALE_LINE_DELAY, FINALE_START_DELAY } from '@/lib/finaleSequence'
import { GITHUB_LATEST_API_URL, GITHUB_RELEASES_URL, isVersionNewer } from '@/lib/appUpdate'

export default function Finale() {
  const setStage = useStore((s) => s.setStage)
  const { dir, progress } = useAutoScrollNav()
  const nickname = useStore((s) => s.nickname)
  const candleBlown = useStore((s) => s.candleBlown)

  useEffect(() => { setStage(5) }, [setStage])
  const [showMessage, setShowMessage] = useState(false)
  const [messageIndex, setMessageIndex] = useState(0)

  const name = nickname || certificateName

  useEffect(() => {
    if (!candleBlown) return
    const timer = setTimeout(() => setShowMessage(true), FINALE_START_DELAY)
    return () => clearTimeout(timer)
  }, [candleBlown])

  useEffect(() => {
    if (!showMessage) return
    if (messageIndex < finalMessages.length) {
      const timer = setTimeout(
        () => setMessageIndex((i) => i + 1),
        FINALE_LINE_DELAY
      )
      return () => clearTimeout(timer)
    }
    celebrate({ particleCount: 200, spread: 120, origin: { y: 0.5 } })
  }, [showMessage, messageIndex])

  const [updateState, setUpdateState] = useState<'idle' | 'checking' | 'current' | 'available' | 'error'>('idle')

  const checkForUpdate = async () => {
    if (!Capacitor.isNativePlatform()) {
      setUpdateState('available')
      window.open(GITHUB_RELEASES_URL, '_blank', 'noopener,noreferrer')
      return
    }

    setUpdateState('checking')
    try {
      const [response, appInfo] = await Promise.all([
        fetch(GITHUB_LATEST_API_URL, { headers: { Accept: 'application/vnd.github+json' } }),
        App.getInfo(),
      ])
      if (!response.ok) throw new Error('release unavailable')
      const release = await response.json() as { tag_name?: string; html_url?: string }
      const latest = release.tag_name ?? ''
      if (latest && isVersionNewer(latest, appInfo.version)) {
        setUpdateState('available')
        await Browser.open({ url: release.html_url || GITHUB_RELEASES_URL })
      } else {
        setUpdateState('current')
      }
    } catch {
      setUpdateState('error')
    }
  }

  const [randomGiftMessage] = useState(() =>
    giftMessages[Math.floor(Math.random() * giftMessages.length)]
  )

  return (
    <>
      <FlowerAnimation />
      <FloatingButterflies count={2} />
      <FloatingFish count={2} />
      <FloatingFlowers count={2} />
      <FloatingPets count={3} />
      <FloatingBalloons count={4} />
      <SakuraPetals count={15} />
      <StageNavigation />
      <main className="relative z-10">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-sakura via-starlight to-cyan bg-clip-text text-transparent py-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            The Grand Finale
          </motion.h1>
          <motion.p
            className="text-text-primary/40 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            One last moment to make this unforgettable
          </motion.p>
        </div>

        <div className="max-w-xl mx-auto px-6 pb-24 md:pb-12 flex flex-col items-center gap-8">
          <CandleBlow />

          <FinaleCertificate name={name} />

          <AnimatePresence>
            {showMessage && (
              <motion.div
                className="text-center mt-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <img src="/Pets/FinalyPicture.png" alt="" className="w-24 h-24 mx-auto mb-4 object-contain" />
                {finalMessages.slice(0, messageIndex).map((msg, i) => (
                  <motion.p
                    key={i}
                    className={`font-heading mb-2 ${
                      i === finalMessages.length - 1
                        ? 'text-2xl sm:text-3xl bg-gradient-to-r from-sakura via-starlight to-cyan bg-clip-text text-transparent font-bold'
                        : i === finalMessages.length - 2
                          ? 'text-xl sm:text-2xl text-starlight'
                          : 'text-text-primary/60'
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    {['🎂', '🌟', '💜', '✨'][i] && (
                      <span className="mr-2">
                        {['🎂', '🌟', '💜', '✨'][i]}
                      </span>
                    )}
                    {msg}
                  </motion.p>
                ))}
                {messageIndex >= finalMessages.length && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-8 space-y-4"
                  >
                    <p className="text-text-primary/50 text-sm italic max-w-md mx-auto leading-relaxed">
                      &ldquo;{randomGiftMessage}&rdquo;
                    </p>
                    <div className="w-16 h-px bg-text-primary/10 mx-auto" />
                    <p className="text-text-primary/30 text-xs">
                      💕 Beneath this moon, forever yours — AniShinSei 💕
                    </p>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {messageIndex >= finalMessages.length && (
            <div className="mt-6 text-center" aria-live="polite">
              <button
                type="button"
                onClick={() => void checkForUpdate()}
                disabled={updateState === 'checking'}
                className="min-h-11 px-2 text-xs tracking-wider text-text-primary/35 hover:text-starlight transition-colors disabled:cursor-wait"
              >
                {updateState === 'idle' && 'A new chapter awaits…'}
                {updateState === 'checking' && 'Turning the page…'}
                {updateState === 'current' && 'This chapter is complete — you’re up to date.'}
                {updateState === 'available' && 'A new chapter is waiting.'}
                {updateState === 'error' && 'We couldn’t check just yet — try again.'}
              </button>
            </div>
          )}
        </div>
      </main>
      <ScrollIndicator dir={dir} progress={progress} />
    </>
  )
}
