export interface Palette {
  name: string
  icon: string
  primary: string
  secondary: string
  accent: string
  atmosphere: string
  bg: string
  bgAlt: string
  glow: string
}

export const palettes: Palette[] = [
  {
    name: 'Cosmic',
    icon: '🌙',
    primary: '#7c3aed',
    secondary: '#22d3ee',
    accent: '#a78bfa',
    atmosphere: '#ff8fa3',
    bg: '#0a0520',
    bgAlt: '#1a0a3e',
    glow: '0 0 20px rgba(124, 58, 237, 0.5)',
  },
  {
    name: 'Sakura',
    icon: '🌸',
    primary: '#ff8fa3',
    secondary: '#ff4d6d',
    accent: '#d4a373',
    atmosphere: '#a78bfa',
    bg: '#1a0520',
    bgAlt: '#2e0a28',
    glow: '0 0 20px rgba(255, 143, 163, 0.5)',
  },
  {
    name: 'Starlight',
    icon: '✨',
    primary: '#22d3ee',
    secondary: '#a78bfa',
    accent: '#ff8fa3',
    atmosphere: '#7c3aed',
    bg: '#050a1a',
    bgAlt: '#0a1530',
    glow: '0 0 20px rgba(34, 211, 238, 0.5)',
  },
]
