import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import { visibleExhibits } from '../casino/secretExhibits.js'

const STATIC_PAGES = [
  { id: 'page-home', title: 'Accueil', subtitle: 'Retour à la page d\'accueil', to: '/' },
  { id: 'page-salles', title: 'Salles', subtitle: 'Toutes les salles du musée', to: '/salles' },
  { id: 'page-frise', title: 'Frise du temps', subtitle: 'La frise 2006–2046', to: '/frise' },
  { id: 'page-roulette', title: 'La Roulette du Destin', subtitle: 'Casino du Temps', to: '/roulette' },
  { id: 'page-croupier', title: 'Vrai ou Futur ?', subtitle: 'Le jeu du croupier', to: '/croupier' },
  { id: 'page-legal', title: 'Mentions légales', subtitle: 'Confidentialité', to: '/mentions-legales' },
]

/**
 * One flat, searchable list: exhibits (respecting the Konami secret-
 * exhibit gate), rooms, and the site's static pages. Each entry carries
 * everything the palette needs to render a result and navigate to it.
 */
export function buildSearchIndex(konamiUnlocked) {
  const roomById = Object.fromEntries(rooms.map((r) => [r.id, r]))

  const exhibitEntries = visibleExhibits(exhibits, konamiUnlocked).map((e) => ({
    id: `exhibit-${e.id}`,
    kind: 'exhibit',
    title: e.title,
    subtitle: `${roomById[e.room]?.name ?? e.room} · ${e.year}`,
    to: `/oeuvre/${e.id}`,
    icon: e.icon,
    room: e.room,
    year: e.year,
    type: e.type,
    fields: [
      { value: e.title, weight: 1 },
      { value: e.summary, weight: 0.6 },
      { value: roomById[e.room]?.name, weight: 0.5 },
      { value: String(e.year), weight: 0.8 },
    ],
  }))

  const roomEntries = rooms.map((r) => ({
    id: `room-${r.id}`,
    kind: 'room',
    title: r.name,
    subtitle: r.intro,
    to: `/salle/${r.id}`,
    icon: r.icon,
    room: r.id,
    fields: [
      { value: r.name, weight: 1 },
      { value: r.intro, weight: 0.5 },
    ],
  }))

  const pageEntries = STATIC_PAGES.map((p) => ({
    ...p,
    kind: 'page',
    icon: '📄',
    fields: [{ value: p.title, weight: 1 }, { value: p.subtitle, weight: 0.4 }],
  }))

  return [...exhibitEntries, ...roomEntries, ...pageEntries]
}
