export interface StageInfo {
  label: string
  href: string
  icon: string
}

export const stages: StageInfo[] = [
  { label: 'Home', href: '/', icon: '/logos/Home.png' },
  { label: 'Story', href: '/timeline', icon: '/logos/Story.png' },
  { label: 'Gallery', href: '/gallery', icon: '/logos/Gallery.png' },
  { label: 'Letter', href: '/letter', icon: '/logos/Letter1.png' },
  { label: 'Wishes', href: '/wishes', icon: '/logos/Wishes.png' },
  { label: 'Finale', href: '/finale', icon: '/logos/Finale.png' },
]

export function getNextSwipeStage(stageIndex: number, stageCount: number): number | null {
  const nextStage = stageIndex + 1
  return stageIndex >= 0 && nextStage < stageCount ? nextStage : null
}

/** Normalize trailing slashes so '/timeline' and '/timeline/' match (next.config uses trailingSlash: true). */
export function normalizePath(path: string | null | undefined): string {
  if (!path) return ''
  const clean = path.split('?')[0].split('#')[0]
  return clean.length > 1 && clean.endsWith('/') ? clean.slice(0, -1) : clean
}
