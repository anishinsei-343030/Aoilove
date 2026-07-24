'use client'

interface ScrollIndicatorProps {
  dir: 'up' | 'down' | null
  progress: number
}

export function ScrollIndicator({ dir, progress }: ScrollIndicatorProps) {
  if (dir === null || progress <= 0) return null

  const rotation = dir === 'up' ? -progress * 180 : progress * 180
  const opacity = Math.min(progress * 2, 0.9)
  const slideY = dir === 'up' ? -(1 - progress) * 100 : (1 - progress) * 100

  return (
    <div
      className={`fixed z-[110] pointer-events-none ${dir === 'up' ? 'top-6' : 'bottom-6'} left-1/2 flex flex-col items-center gap-1`}
      style={{
        transform: `translateX(-50%) translateY(${slideY}%)`,
        opacity,
        transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out',
      }}
    >
      <div style={{ width: 36, height: 36 }}>
        <img
          src="/logos/SakuraTabSwitch.png"
          alt=""
          className="w-full h-full object-contain"
          style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 0.1s ease-out' }}
        />
      </div>
      <span className="text-xs whitespace-nowrap" style={{ color: 'var(--text-primary)', opacity: Math.min(progress * 3, 0.7) }}>
        {dir === 'up' ? 'Previous page' : 'Next page'}
      </span>
    </div>
  )
}
