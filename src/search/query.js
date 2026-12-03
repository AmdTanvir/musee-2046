// Natural-language query parsing for the command palette — pure
// functions, no AI call, no network: a handful of French keyword and
// date patterns turned into a plain filter object. Honest about what it
// is: a small rule-based parser, not a language model.

const ROOM_KEYWORDS = {
  sante: ['sante', 'santé', 'vivant'],
  energie: ['energie', 'énergie'],
  climat: ['climat', 'planete', 'planète'],
  espace: ['espace', 'spatial'],
  communication: ['communication', 'savoir', 'info'],
  societe: ['societe', 'société', 'social'],
}

const FUTURE_KEYWORDS = ['futur', 'futuriste', 'avenir']
const REAL_KEYWORDS = ['reel', 'réel', 'realite', 'réalité', 'vrai', 'passe', 'passé']

// Strips accents so "énergie" and "energie" match the same way, and
// lower-cases for case-insensitive comparison everywhere below.
export function normalize(str) {
  return str
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip combining diacritical marks (é → e, etc.)
    .toLowerCase()
    .trim()
}

/**
 * Parses a free-text query into a filter object:
 *   { text, room, type, yearMin, yearMax, yearExact }
 * `text` is whatever's left after recognised keywords/dates are
 * stripped out — the part to fuzzy-match against title/summary.
 */
export function parseQuery(raw) {
  const filter = { text: '', room: null, type: null, yearMin: null, yearMax: null, yearExact: null }
  if (!raw || !raw.trim()) return filter

  let q = ` ${normalize(raw)} `

  const consume = (pattern, apply) => {
    const m = q.match(pattern)
    if (m) {
      apply(m)
      q = q.replace(pattern, ' ')
    }
  }

  // Year ranges and bounds — most specific patterns first.
  consume(/\bentre (\d{4}) et (\d{4})\b/, (m) => {
    filter.yearMin = Math.min(Number(m[1]), Number(m[2]))
    filter.yearMax = Math.max(Number(m[1]), Number(m[2]))
  })
  consume(/\b(?:apres|après|depuis) (\d{4})\b/, (m) => { filter.yearMin = Number(m[1]) })
  consume(/\b(?:avant|jusqu'en|jusqua) (\d{4})\b/, (m) => { filter.yearMax = Number(m[1]) })
  // A bare year left over (no min/max keyword) means "exactly this year".
  consume(/\b(\d{4})\b/, (m) => { filter.yearExact = Number(m[1]) })

  for (const word of FUTURE_KEYWORDS) {
    if (new RegExp(`\\b${word}\\b`).test(q)) { filter.type = 'future'; q = q.replace(new RegExp(`\\b${word}\\b`), ' ') }
  }
  for (const word of REAL_KEYWORDS) {
    if (new RegExp(`\\b${word}\\b`).test(q)) { filter.type = 'real'; q = q.replace(new RegExp(`\\b${word}\\b`), ' ') }
  }

  for (const [room, keywords] of Object.entries(ROOM_KEYWORDS)) {
    for (const word of keywords) {
      const pattern = new RegExp(`\\b${word}\\b`)
      if (pattern.test(q)) { filter.room = room; q = q.replace(pattern, ' ') }
    }
  }

  filter.text = q.replace(/\s+/g, ' ').trim()
  return filter
}

/** Does `exhibit` satisfy the filter's room/type/year constraints? */
export function matchesFilter(exhibit, filter) {
  if (filter.room && exhibit.room !== filter.room) return false
  if (filter.type && exhibit.type !== filter.type) return false
  if (filter.yearMin != null && exhibit.year < filter.yearMin) return false
  if (filter.yearMax != null && exhibit.year > filter.yearMax) return false
  if (filter.yearExact != null && exhibit.year !== filter.yearExact) return false
  return true
}
