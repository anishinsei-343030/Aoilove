/** Swipe navigation gating for story gates. Wishes unlock after one wish is saved. */
export function isStageGated(
  stageIndex: number,
  direction: 'up' | 'down',
  letterRevealed: boolean,
  wishCompleted = false
): boolean {
  if (stageIndex === 4 && direction === 'down') {
    return !wishCompleted
  }
  return stageIndex === 3 && direction === 'down' && !letterRevealed
}
