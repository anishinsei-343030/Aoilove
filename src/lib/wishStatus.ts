export type WishStatus = 'synced' | 'queued' | 'local'

export function wishStatusCopy(status: WishStatus): string {
  if (status === 'synced') {
    return 'Your wish has been cast into the stars and saved everywhere.'
  }
  if (status === 'queued') {
    return 'Your wish is saved safely on this device and will sync once you are back online.'
  }
  return 'Your wish is saved on this device. Sign in with Google to share it with everyone.'
}
