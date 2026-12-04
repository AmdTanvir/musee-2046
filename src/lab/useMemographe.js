import { useEffect, useState } from 'react'
import { createSignalState, forceExceedance, resetSignal, stepSignal } from './signal.js'

const TICK_MS = 1000
const HISTORY_LENGTH = 120 // ~2 minutes of 1-second ticks, for the rolling curve

function withHistory(signalState, prevHistory = []) {
  return { ...signalState, history: [...prevHistory, signalState.value].slice(-HISTORY_LENGTH) }
}

/**
 * Ticks the Mémographe simulation roughly once per second. Paused while
 * the tab is hidden (no point simulating readings nobody's watching —
 * and it stops a background tab from accumulating work); on returning,
 * it simply resumes 1s ticks rather than "catching up" the elapsed time
 * in one jump, which keeps the resumed reading sane after a long pause.
 *
 * StrictMode-safe: `intervalId` lives in the effect's own closure, not a
 * ref shared across renders, so React's dev-mode mount→cleanup→remount
 * double-invocation just clears one interval and starts a fresh one —
 * never two running at once.
 */
export function useMemographe() {
  const [state, setState] = useState(() => withHistory(createSignalState()))

  useEffect(() => {
    let intervalId = null

    const tick = () => {
      setState((prev) => withHistory(stepSignal(prev, TICK_MS), prev.history))
    }
    const start = () => {
      if (intervalId === null) intervalId = setInterval(tick, TICK_MS)
    }
    const stop = () => {
      if (intervalId !== null) {
        clearInterval(intervalId)
        intervalId = null
      }
    }
    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    if (!document.hidden) start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const forceAlert = () => {
    setState((prev) => withHistory(forceExceedance(prev), prev.history))
  }

  const reset = () => {
    setState(withHistory(resetSignal()))
  }

  return { ...state, forceAlert, reset }
}
