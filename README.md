# Musée des Réussites de l'Humanité 2006–2046

Nuit de l'Info 2026 — main subject: "votre musée des réussites de l'Humanité".

We came back from 2046 and our memories are fading. This museum shows inventions and discoveries
from 2006 to 2046, sorted into themed rooms. Future exhibits ("souvenirs du futur") slowly blur
until a visitor opens them to restore them.

## Run locally

```bash
npm install
npm run dev
npm test     # vitest — bandit.js, croupier.js, wheel.js, query.js, favourites/recent
npm run lint # oxlint
```

The optional Claude-powered croupier dialogue (see below) only runs on
a real Vercel deployment with `ANTHROPIC_API_KEY` set — `npm run dev`
doesn't serve `/api` routes at all, and the game works identically
without it either way.

## Project layout

| Path | What it is |
|---|---|
| `src/data/rooms.json` | Museum rooms |
| `src/data/exhibits.json` | Exhibits: add new ones here, no code needed |
| `src/pages/` | One file per page (Home, Rooms, Room, Exhibit, Timeline, Legal, Roulette, Croupier, NotFound, Escape) |
| `src/components/ExhibitCard.jsx` | Exhibit card used in rooms, timeline, and the roulette's guided tour |
| `src/memory.jsx` | The "fading memories" mechanic |
| `src/casino/` | The Casino du Temps — see `JURY_GUIDE_CGI.md` for the full breakdown |
| `api/croupier.js` | Optional Vercel serverless function: Claude-generated croupier lines |
| `src/index.css` | All styles — design tokens at the top, themes right below |
| `src/search/` | Local NL query parsing (`query.js`), fuzzy matching, the search index |
| `src/favourites/` | Favourites + recently-viewed (localStorage, shared via context) |
| `src/toast/` | The toast/notification system |
| `src/components/CommandPalette.jsx` | Ctrl/Cmd+K search + quick actions |
| `src/components/ErrorBoundary.jsx` | App-wide crash recovery screen |

## Features
- Themed rooms, exhibit pages, 2006–2046 timeline slider
- Fading memories mechanic for future exhibits
- Audio-guide (browser text-to-speech)
- **Le Casino du Temps**: a memory-chip economy, an AI-driven "Roulette
  du Destin" that learns your tastes (Thompson Sampling bandit, with a
  live "Pourquoi cette salle ?" explainability panel), and an adaptive
  croupier card game ("Vrai ou Futur ?") that favours your weak spots
  and bluffs more where you've shown mastery — see `JURY_GUIDE_CGI.md`
  for the full breakdown and all the bonus references (themed 404,
  Konami code, "Mode Tapis vert", themed avatars, Web-Audio sounds,
  "Mise au hasard", a croupier mascot that doubles as the museum guide)
- Accessibility: skip link, keyboard navigation, visible focus, high-contrast and large-text toggles, reduced motion
- No cookies, no tracking, no external assets (sounds are generated with the Web Audio API — no audio files)
- **Design system**: one consolidated token scale (colour, spacing, radius, shadow, type,
  motion) in `src/index.css`, three colour modes (dark, light, system) on top of the existing
  high-contrast and Tapis vert — all pure CSS variables, one theme switcher in the header
- **Micro-interactions & motion**: card elevation + accent border on hover/focus, an animated
  nav indicator, accessible tooltips, a staggered scroll-reveal on every card grid
  (`useReveal`), a route-change fade, an animated chip counter, and an animatable
  "Pourquoi cette salle ?" panel (`Collapsible`, replacing native `<details>`)
- **Command palette** (`Ctrl`/`Cmd` + `K`, or the header search button): fuzzy search across
  every exhibit/room/page, plus a local natural-language parser (`src/search/query.js`) for
  queries like *"énergie après 2030"* or *"futur espace"* — exact filters, not a guess, with
  results in the bandit's preferred room marked "Recommandé"
- **Favourites & recently viewed**: ♥ on any exhibit, a "Mes favoris" section on Salles, a
  "Récemment consultés" section on Home — both localStorage-only (see Mentions légales)
- **Toasts**: chips earned/spent, a memory restored, a favourite added/removed, the Konami
  jackpot, and a one-time notice if the optional AI croupier line falls back to local dialogue
- **Keyboard shortcuts** (`?` for the in-app help): `Ctrl`/`Cmd`+`K` palette, `g` then `s`/`f`/`c`
  for Salles/Frise/Casino, `r` for a random exhibit
- **Error boundary**: an app-wide crash recovery screen, themed like the 404 ("Rien ne va plus")

## Défi CGI Casino

This project targets the CGI "casino" challenge with an original,
fully-integrated mechanic rather than a bolt-on mini-game — see
[`JURY_GUIDE_CGI.md`](./JURY_GUIDE_CGI.md) for the jury-facing writeup
(how to use it, which file does what, the full list of bonus
references) and `src/casino/` for the code itself. The AI is real and
explainable, not decorative: a hand-implemented Thompson Sampling
multi-armed bandit (`src/casino/bandit.js`, Beta/Gamma sampling from
scratch, 19 unit tests) picks which room the wheel favours, and an
adaptive croupier (`src/casino/croupier.js`, 15 unit tests) keeps a
skill model of the player to decide which cards to draw and how often
to bluff — tuned to stay fair and educational, never a pure grind.

## Team
- [names]

## Défis
- [list the challenges entered]
