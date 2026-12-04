import { useEffect, useState } from 'react'
import { isFound, isHintUnlocked, loadProgress, markFound, saveProgress, unlockHint } from './carnetProgress.js'

const HINT_COST = 1
const FOUND_REWARD = 2

/**
 * Wires the pure carnetProgress reducer to localStorage and to the
 * existing casino chips (via CasinoContext's earnChips — the only
 * place this hook touches game state, and only ever additively: +2 for
 * a correct answer, -1 for a paid hint, exactly mirroring every other
 * chip-earning action already in the app).
 */
export function useCarnet(casino) {
  const [progress, setProgress] = useState(loadProgress)

  useEffect(() => saveProgress(progress), [progress])

  const answer = (anomalyId, chosenOption, correctAnswer) => {
    const correct = chosenOption === correctAnswer
    if (correct) {
      // Bug caught while testing: calling casino.earnChips() (another
      // component's setState) from *inside* this setProgress updater
      // triggered React's "Cannot update a component while rendering a
      // different component" warning — and under StrictMode, where
      // updater functions are invoked twice to catch exactly this kind
      // of impurity, it silently awarded the chips twice. Computing the
      // pure result first and only then calling setProgress + earnChips
      // as plain, separate statements keeps both calls to exactly once.
      const { progress: next, awarded } = markFound(progress, anomalyId)
      setProgress(next)
      if (awarded) casino?.earnChips(FOUND_REWARD)
    }
    return correct
  }

  const unlockSecondHint = (anomalyId) => {
    if (!casino || casino.chips < HINT_COST) return false
    const { progress: next, spent } = unlockHint(progress, anomalyId)
    setProgress(next)
    if (spent) casino.earnChips(-HINT_COST)
    return true
  }

  return {
    progress,
    isFound: (id) => isFound(progress, id),
    isHintUnlocked: (id) => isHintUnlocked(progress, id),
    foundCount: progress.found.length,
    answer,
    unlockSecondHint,
  }
}
