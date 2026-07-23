'use client'

interface ScrollIndicatorProps {
  dir: 'up' | 'down' | null
  progress: number
}

export function ScrollIndicator({ dir, progress }: ScrollIndicatorProps) {
  if (dir === null || progress <= 0) return null

  const rotation = dir === 'up' ? -progress * 180 : progress * 180
  const opacity = Math.min(progress * 2, 0.8)

  return (
    <div
      className={`fixed z-[100] pointer-events-none ${dir === 'up' ? 'top-6' : 'bottom-6'} left-1/2`}
      style={{
        transform: `translateX(-50%) rotate(${rotation}deg)`,
        opacity,
        transition: 'transform 0.1s ease-out, opacity 0.2s ease-out',
        width: 36,
        height: 36,
      }}
    >
      <img src="/logos/SakuraTabSwitch.png" alt="" className="w-full h-full object-contain" />
    </div>
  )
}
