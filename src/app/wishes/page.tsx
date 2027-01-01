'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { StageNavigation } from '@/components/StageNavigation'
import { WishCard } from '@/components/WishCard'
import { FloatingFlowers } from '@/components/FloatingFlowers'
import { WishWell } from '@/components/WishWell'
import { FloatingButterflies } from '@/components/FloatingButterflies'
import { FloatingFish } from '@/components/FloatingFish'
import { FloatingPets } from '@/components/FloatingPets'
import { FloatingPandas } from '@/components/FloatingPandas'
import { FloatingBalloons } from '@/components/FloatingBalloons'
import { SakuraPetals } from '@/components/SakuraPetals'
import { useStore } from '@/store/useStore'
import { useAutoScrollNav } from '@/hooks/useAutoScrollNav'
import { ScrollIndicator } from '@/components/ScrollIndicator'
import { wishesList } from '@/lib/messages'
import { formatTimestamp } from '@/lib/manageUi'
import { fetchWishRepliesPublic, subscribeWishReplies, subscribeWishes, type WishReply } from '@/lib/moderation'
import { subscribeAuthChanges } from '@/lib/auth'
import type { User } from '@supabase/supabase-js'

export default function Wishes() {
  const setStage = useStore((s) => s.setStage)
  const { dir, progress } = useAutoScrollNav()
  const completeStage = useStore((s) => s.completeStage)
  const wishes = useStore((s) => s.wishes)
  const hydrateWishes = useStore((s) => s.hydrateWishes)
  const router = useRouter()
  const titleTaps = useRef<number[]>([])
  const [wishReplies, setWishReplies] = useState<WishReply[]>([])

  useEffect(() => { setStage(4) }, [setStage])
  useEffect(() => {
    let active = true
    let unsubWishes = () => {}
    let unsubReplies = () => {}
    let unsubscribeAuth: (() => void) | undefined

    const applyUser = (user: User | null) => {
      unsubWishes()
      unsubReplies()
      unsubWishes = () => {}
      unsubReplies = () => {}
      if (!active) return
      void hydrateWishes()
      if (user) {
        void fetchWishRepliesPublic().then((rows) => { if (active) setWishReplies(rows) })
        unsubWishes = subscribeWishes(() => void hydrateWishes())
        unsubReplies = subscribeWishReplies(() => {
          void fetchWishRepliesPublic().then((rows) => { if (active) setWishReplies(rows) })
        })
      } else {
        setWishReplies([])
      }
    }

    void subscribeAuthChanges(applyUser).then((unsub) => {
      unsubscribeAuth = unsub
    })

    const onVisible = () => {
      if (document.visibilityState === 'visible') void hydrateWishes()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisible)
      unsubscribeAuth?.()
      unsubWishes()
      unsubReplies()
    }
  }, [hydrateWishes])

  useEffect(() => {
    const onOnline = () => { hydrateWishes() }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [hydrateWishes])

  const handleTitleTap = () => {
    const now = Date.now()
    titleTaps.current = [...titleTaps.current.filter((t) => now - t < 1500), now]
    if (titleTaps.current.length >= 3) {
      titleTaps.current = []
      router.push('/manage')
    }
  }

  return (
    <>
      <SakuraPetals count={15} />
      <FloatingPandas count={4} />
      <FloatingFlowers count={3} />
      <FloatingButterflies count={2} />
      <FloatingFish count={2} />
      <FloatingPets count={3} />
      <FloatingBalloons count={4} />
      <StageNavigation />
      <main className="relative z-10">
        <div className="pt-24 pb-8 text-center px-6">
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-cyan to-starlight bg-clip-text text-transparent py-2 cursor-default"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleTitleTap}
          >
            Wishes for You
          </motion.h1>
          <motion.p
            className="text-text-primary/40 text-sm mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Wishes cast into the stars, just for you
          </motion.p>
        </div>

        <div className="max-w-4xl mx-auto px-6 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {wishesList.map((wish, i) => (
              <WishCard key={i} {...wish} index={i} />
            ))}
          </div>
        </div>

        {wishes.length > 0 && (
          <div className="max-w-xl mx-auto px-6 pb-10">
            <h2 className="text-xl font-heading text-center text-text-primary/70 mb-6">
              Your Wishes ✨
            </h2>
            <div className="space-y-3">
              {wishes.map((wish, i) => (
                <motion.div
                  key={wish.id}
                  className="p-4 rounded-xl bg-gradient-to-br from-starlight/[0.08] to-rose-400/[0.06] border border-starlight/15"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">💭</span>
                    <p className="text-text-primary/80 text-sm leading-relaxed">{wish.text}</p>
                  </div>
                  <p className="mt-2 ml-8 text-[11px] text-text-primary/35">
                    {(wish.user_name && wish.user_name.trim()) || 'Someone'} · {formatTimestamp(wish.created_at)}
                  </p>
                  {wishReplies.filter((reply) => reply.wish_id === wish.id && !reply.archived_at).length > 0 && (
                    <div className="mt-3 space-y-2">
                      {wishReplies.filter((reply) => reply.wish_id === wish.id && !reply.archived_at).map((reply) => (
                        <p key={reply.id} className="ml-8 rounded-lg border border-starlight/15 bg-starlight/[0.04] px-3 py-2 text-xs text-text-primary/70">
                          ↳ {reply.text}
                        </p>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div className="max-w-xl mx-auto px-6 pb-20">
          <WishWell onWishSent={() => completeStage(4)} />
        </div>
      </main>
      <ScrollIndicator dir={dir} progress={progress} />
    </>
  )
}
