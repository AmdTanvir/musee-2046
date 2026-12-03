import { normalize } from './query.js'

/**
 * A small, honest fuzzy score (no external library): exact substring
 * matches score highest, then a subsequence match (every query letter
 * appears in order, typo-tolerant for things like missing accents or a
 * dropped letter) scores lower but still counts. Returns 0 for no match.
 */
export function fuzzyScore(query, target) {
  const q = normalize(query)
  const t = normalize(target)
  if (!q) return 0
  if (t === q) return 100
  if (t.startsWith(q)) return 80
  if (t.includes(q)) return 60

  // Subsequence check: can every character of q be found in order in t?
  let qi = 0
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi += 1
  }
  if (qi === q.length) return 30
  return 0
}

/** Best score for `query` across several weighted fields of one record. */
export function scoreRecord(query, fields) {
  let best = 0
  for (const { value, weight } of fields) {
    if (!value) continue
    const s = fuzzyScore(query, String(value)) * weight
    if (s > best) best = s
  }
  return best
}
