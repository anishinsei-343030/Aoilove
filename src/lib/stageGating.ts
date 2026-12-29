/** Swipe navigation gating — only Letter (3) -> Wishes (4) downward requires revealing the letter. */
export function isStageGated(
  stageIndex: number,
  direction: 'up' | 'down',
  letterRevealed: boolean
): boolean {
  return stageIndex === 3 && direction === 'down' && !letterRevealed
}
