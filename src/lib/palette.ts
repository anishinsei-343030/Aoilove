export interface Palette {
  name: string
  icon: string
  mode: 'dark' | 'light'
  primary: string
  secondary: string
  accent: string
  atmosphere: string
  bg: string
  bgAlt: string
  text: string
  textMuted: string
  textDim: string
  glow: string
}

export const palettes: Palette[] = [
  {
    name: 'Cosmic',
    icon: '🌙',
    mode: 'dark',
    primary: '#7c3aed',
    secondary: '#22d3ee',
    accent: '#a78bfa',
    atmosphere: '#ff8fa3',
    bg: '#0a0520',
    bgAlt: '#1a0a3e',
    text: '#f0eaff',
    textMuted: '#8a7faa',
    textDim: '#585075',
    glow: '0 0 20px rgba(124, 58, 237, 0.5)',
  },
  {
    name: 'Sakura',
    icon: '🌸',
    mode: 'dark',
    primary: '#ff8fa3',
    secondary: '#ff4d6d',
    accent: '#d4a373',
    atmosphere: '#a78bfa',
    bg: '#1a0520',
    bgAlt: '#2e0a28',
    text: '#f0eaff',
    textMuted: '#bf8fa3',
    textDim: '#8f6a7a',
    glow: '0 0 20px rgba(255, 143, 163, 0.5)',
  },
  {
    name: 'Starlight',
    icon: '💟',
    mode: 'light',
    primary: '#8b5cf6',
    secondary: '#22d3ee',
    accent: '#a78bfa',
    atmosphere: '#f472b6',
    bg: '#fff5f7',
    bgAlt: '#fce7f3',
    text: '#1a0520',
    textMuted: '#6b21a8',
    textDim: '#9d174d',
    glow: '0 0 20px rgba(139, 92, 246, 0.3)',
  },
]
