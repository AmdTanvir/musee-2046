// Pure helper for "recently viewed": most-recent-first, no duplicates,
// capped at `max` entries.
export function addRecent(ids, id, max = 6) {
  const withoutId = ids.filter((x) => x !== id)
  return [id, ...withoutId].slice(0, max)
}
