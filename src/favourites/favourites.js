// Pure helpers for the favourites list — an array of exhibit ids, no
// duplicates, order preserved. Storage (try/catch, same pattern as the
// rest of the app) lives in useFavourites.js; this file has no browser
// APIs, so it's trivially unit-testable.

export function toggleFavourite(ids, id) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
}

export function isFavourite(ids, id) {
  return ids.includes(id)
}
