import confetti from 'canvas-confetti'

let heart: confetti.Shape | null = null
let star: confetti.Shape | null = null

function getShapes() {
  if (!heart) {
    try {
      heart = confetti.shapeFromPath('M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z')
      star = confetti.shapeFromPath('M12 0l3.09 6.26L22 7.27l-5 4.87 1.18 6.88L12 16.03l-6.18 3.25L7 12.14 2 7.27l6.91-1.01L12 0z')
    } catch {
      return { heart: undefined, star: undefined }
    }
  }
  return { heart, star }
}

type BurstOptions = {
  particleCount?: number
  spread?: number
  origin?: { x?: number; y?: number }
  colors?: string[]
}

export function celebrate(opts: BurstOptions = {}) {
  const {
    particleCount = 80,
    spread = 70,
    origin = { y: 0.6 },
    colors = ['#a78bfa', '#22d3ee', '#ff8fa3', '#d4a373', '#ff4d6d'],
  } = opts

  const { heart: h, star: s } = getShapes()

  confetti({
    particleCount: Math.floor(particleCount * 0.6),
    spread,
    origin,
    colors,
    shapes: ['square', 'circle'],
    scalar: 0.8,
  })

  if (h) {
    confetti({
      particleCount: Math.floor(particleCount * 0.25),
      spread: spread * 0.7,
      origin: { x: 0.45, y: origin.y ?? 0.6 },
      colors: ['#d4a373', '#a78bfa'],
      shapes: [h],
      scalar: 0.6,
    })
  }

  if (s) {
    confetti({
      particleCount: Math.floor(particleCount * 0.15),
      spread: spread * 0.7,
      origin: { x: 0.55, y: origin.y ?? 0.6 },
      colors: ['#ff8fa3', '#22d3ee'],
      shapes: [s],
      scalar: 0.5,
    })
  }
}
