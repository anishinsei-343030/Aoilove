export const CANVAS_WIDTH = 1600
export const CANVAS_HEIGHT = 1200

export const CERTIFICATE_PANDA_SOURCES = [
  '/pandas/cilukba.gif',
  '/pandas/pandaputih.gif',
  '/pandas/pusn.gif',
  '/pandas/mndkat.gif',
] as const

export function sanitizeDownloadName(name: string): string {
  const normalized = name
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return normalized || 'certificate'
}

export function isImageDrawable(image: { naturalWidth?: number; naturalHeight?: number } | null): boolean {
  return !!image && (image.naturalWidth ?? 0) > 0 && (image.naturalHeight ?? 0) > 0
}

export function hasVisibleCertificatePixels(pixels: Uint8ClampedArray): boolean {
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] > 0 && pixels[i] + pixels[i + 1] + pixels[i + 2] > 24) return true
  }
  return false
}

export function getSafeCertificatePositions() {
  return {
    pandas: [
      { x: 150, y: 110, w: 240, rot: -0.22 },
      { x: 1210, y: 110, w: 240, rot: 0.2 },
      { x: 140, y: 820, w: 230, rot: 0.25 },
      { x: 1230, y: 820, w: 230, rot: -0.15 },
    ],
    flowers: [
      { x: 220, y: 610, w: 150, rot: -0.2 },
      { x: 1380, y: 610, w: 150, rot: 0.2 },
    ],
    pets: [
      { x: 440, y: 740, w: 120, rot: -0.12 },
      { x: 1160, y: 740, w: 120, rot: 0.12 },
    ],
  }
}
