'use client'

import { motion } from 'framer-motion'

interface WishCardProps {
  icon: string
  title: string
  text: string
  index: number
}

export function WishCard({ icon, title, text, index }: WishCardProps) {
  return (
    <motion.div
      className="group p-6 rounded-2xl bg-gradient-to-br from-starlight/[0.15] to-rose-400/[0.10] backdrop-blur-md border border-starlight/20 hover:bg-text-primary/[0.2] hover:border-starlight/40 transition-[background-color,border-color,transform] duration-300"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.06, duration: 0.5 }}
      whileHover={{ y: -4 }}
    >
      <div className="text-3xl mb-4">{icon}</div>
      <h3 className="text-lg text-text-primary/95 mb-2 group-hover:text-starlight transition-colors">
        {title}
      </h3>
      <p className="text-text-primary/80 text-sm leading-relaxed group-hover:text-text-primary/90 transition-colors">{text}</p>
    </motion.div>
  )
}
