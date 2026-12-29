export const CANVAS_WIDTH = 640
export const CANVAS_HEIGHT = 480

export function scalePointer(clientX: number, clientY: number, rect: { left: number; top: number; width: number; height: number }): { x: number; y: number } | null {
  if (rect.width <= 0 || rect.height <= 0) return null
  return {
    x: ((clientX - rect.left) * CANVAS_WIDTH) / rect.width,
    y: ((clientY - rect.top) * CANVAS_HEIGHT) / rect.height,
  }
}

export function revealThreshold(cssWidth: number): number {
  return cssWidth < 380 ? 0.35 : 0.5
}

export function clearRatio(alphaData: Uint8ClampedArray | Uint8Array): number {
  const pixels = alphaData.length / 4
  if (pixels === 0) return 0
  let cleared = 0
  for (let i = 3; i < alphaData.length; i += 4) {
    if (alphaData[i] === 0) cleared++
  }
  return cleared / pixels
}

export function isRevealed(alphaData: Uint8ClampedArray | Uint8Array, cssWidth: number): boolean {
  return clearRatio(alphaData) > revealThreshold(cssWidth)
}

export function canvasBrushRadius(cssWidth: number): number {
  if (cssWidth <= 0) return 16
  return Math.max(16, Math.min(24, cssWidth * 0.06)) * (CANVAS_WIDTH / cssWidth)
}
