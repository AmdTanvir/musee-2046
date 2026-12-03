import { matchesFilter, parseQuery } from './query.js'
import { scoreRecord } from './fuzzy.js'

function isTopRoom(roomId, weights) {
  if (!roomId || !weights) return false
  let best = null
  for (const [id, w] of Object.entries(weights)) {
    if (best === null || w > weights[best]) best = id
  }
  return best === roomId
}

/**
 * Runs one query against the flat search index: natural-language
 * filters (room/type/year, via query.js) narrow the candidates, then
 * fuzzy text matching ranks what's left. `roomWeights` (the bandit's
 * current room weights, see CasinoContext.wheelWeights()) gives exhibits
 * in your most-preferred room a small "recommandé" nudge — never
 * enough to override an actual text match, just a tie-breaker.
 */
export function runSearch(index, rawQuery, roomWeights) {
  const filter = parseQuery(rawQuery)
  const hasStructuredFilter = Boolean(
    filter.room || filter.type || filter.yearMin != null || filter.yearMax != null || filter.yearExact != null,
  )
  if (!filter.text && !hasStructuredFilter) return []

  const results = []
  for (const entry of index) {
    if (hasStructuredFilter) {
      if (entry.kind === 'exhibit') {
        if (!matchesFilter(entry, filter)) continue
      } else {
        if (filter.type) continue // rooms/pages have no real/future concept
        if (filter.room && entry.room !== filter.room) continue
        if (filter.yearMin != null || filter.yearMax != null || filter.yearExact != null) continue
      }
    }

    const textScore = filter.text ? scoreRecord(filter.text, entry.fields) : 50
    if (filter.text && textScore === 0) continue

    const recommended = entry.kind === 'exhibit' && isTopRoom(entry.room, roomWeights)
    results.push({ entry, score: textScore + (recommended ? 5 : 0), recommended })
  }

  results.sort((a, b) => b.score - a.score)
  return results.slice(0, 20).map((r) => ({ ...r.entry, recommended: r.recommended }))
}
