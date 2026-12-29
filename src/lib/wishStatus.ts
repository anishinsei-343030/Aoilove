export type WishStatus = 'synced' | 'queued'

export function wishStatusCopy(status: WishStatus): string {
  if (status === 'synced') {
    return 'Your wish has been cast into the stars and saved everywhere.'
  }
  return 'Your wish is saved safely on this device and will sync once you are back online.'
}
