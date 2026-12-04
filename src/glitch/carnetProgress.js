// Pure progress reducer for the Carnet de l'enquêteur. No React, no
// casino context — this file only knows about two lists of anomaly
// ids: which ones have been correctly answered, and which ones had
// their second (paid) hint tier unlocked. Persistence (localStorage,
// try/catch) lives in useCarnet.js; this file is trivially testable.

const STORAGE_KEY = 'musee-2046-carnet-v1'

export function emptyProgress() {
  return { found: [], hintsUnlocked: [] }
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw)
    return {
      found: Array.isArray(parsed?.found) ? parsed.found : [],
      hintsUnlocked: Array.isArray(parsed?.hintsUnlocked) ? parsed.hintsUnlocked : [],
    }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    /* localStorage unavailable (private mode, quota, ...) — fail silently */
  }
}

export function isFound(progress, anomalyId) {
  return progress.found.includes(anomalyId)
}

export function isHintUnlocked(progress, anomalyId) {
  return progress.hintsUnlocked.includes(anomalyId)
}

/**
 * Marks an anomaly as correctly found. Idempotent: answering the same
 * card correctly twice never duplicates the id and never reports a
 * second reward — the caller (useCarnet) only grants the +2 chips when
 * `awarded` is true.
 */
export function markFound(progress, anomalyId) {
  if (progress.found.includes(anomalyId)) {
    return { progress, awarded: false }
  }
  return { progress: { ...progress, found: [...progress.found, anomalyId] }, awarded: true }
}

/** Same idempotency guarantee for unlocking a tier-2 hint (costs 1 chip once). */
export function unlockHint(progress, anomalyId) {
  if (progress.hintsUnlocked.includes(anomalyId)) {
    return { progress, spent: false }
  }
  return { progress: { ...progress, hintsUnlocked: [...progress.hintsUnlocked, anomalyId] }, spent: true }
}
