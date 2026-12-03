// Favourites + recently-viewed, both localStorage-only (try/catch, same
// pattern as CasinoContext and the rest of the app) and both shared via
// one context — a single ExhibitCard toggling a favourite needs every
// other card and the Home page's "recently viewed" list to see it too,
// which two independent per-component hooks reading localStorage
// wouldn't guarantee without a page reload.
import { createContext, useContext, useEffect, useState } from 'react'
import { isFavourite, toggleFavourite } from './favourites.js'
import { addRecent } from './recent.js'

const FAV_KEY = 'musee-2046-favourites'
const RECENT_KEY = 'musee-2046-recent'
const RECENT_MAX = 6

function loadList(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    /* localStorage unavailable (private mode, quota, ...) — fail silently */
  }
}

const FavouritesContext = createContext(null)

export function FavouritesProvider({ children }) {
  const [favouriteIds, setFavouriteIds] = useState(() => loadList(FAV_KEY))
  const [recentIds, setRecentIds] = useState(() => loadList(RECENT_KEY))

  useEffect(() => saveList(FAV_KEY, favouriteIds), [favouriteIds])
  useEffect(() => saveList(RECENT_KEY, recentIds), [recentIds])

  const value = {
    favouriteIds,
    isFavourite: (id) => isFavourite(favouriteIds, id),
    // Returns whether the exhibit is now a favourite (after the toggle),
    // so callers can show the right toast line without re-reading state.
    toggleFavourite: (id) => {
      let nowFavourite = false
      setFavouriteIds((prev) => {
        const next = toggleFavourite(prev, id)
        nowFavourite = next.includes(id)
        return next
      })
      return nowFavourite
    },
    recentIds,
    recordView: (id) => setRecentIds((prev) => addRecent(prev, id, RECENT_MAX)),
  }

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>
}

export const useFavourites = () => useContext(FavouritesContext)
