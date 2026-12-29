export function createTypewriterController(lines: string[], onComplete: () => void) {
  let lineIndex = 0
  let charIndex = 1
  let completionCount = 0
  let finished = false

  const finish = () => {
    if (finished) return
    finished = true
    completionCount++
    onComplete()
  }

  return {
    visibleText: () => (lines[lineIndex] ?? '').slice(0, charIndex),
    tick: () => {
      if (finished) return
      const line = lines[lineIndex] ?? ''
      if (charIndex < line.length) charIndex++
      else if (lineIndex < lines.length - 1) lineIndex++
      else finish()
    },
    skip: () => {
      if (finished) return
      lineIndex = Math.max(0, lines.length - 1)
      charIndex = (lines[lineIndex] ?? '').length
      finish()
    },
    completed: () => finished,
    completionCount: () => completionCount,
  }
}
