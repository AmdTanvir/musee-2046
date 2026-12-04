# Musée des Réussites de l'Humanité 2006–2046

Nuit de l'Info 2026 — main subject: "votre musée des réussites de l'Humanité".

We came back from 2046 and our memories are fading. This museum shows inventions and discoveries
from 2006 to 2046, sorted into themed rooms. Future exhibits ("souvenirs du futur") slowly blur
until a visitor opens them to restore them.

## Run locally

```bash
npm install
npm run dev
npm test     # vitest — bandit.js, croupier.js, wheel.js, query.js, favourites/recent, signal.js, anomalies/carnetProgress
npm run lint # oxlint
npm run report:glitch # regenerates docs/ANOMALIES.md from src/glitch/anomalies.js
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
| `src/lab/` | Le Mémographe (Ctrl+Alt+Lab): `signal.js` (pure simulation), `useMemographe.js`, Gauge/Sparkline SVGs |
| `src/pages/Memographe.jsx` | The Mémographe page, `/#/memographe` |
| `src/glitch/` | "Un bug dans la matrice": `anomalies.js` (single source of truth), the Carnet de l'enquêteur, the footer-clock glitch |
| `src/pages/Carnet.jsx` | Carnet de l'enquêteur, `/#/carnet` (not in the nav — reached via the Guide or a direct URL) |
| `scripts/glitch-report.mjs` | Generates `docs/ANOMALIES.md` from `src/glitch/anomalies.js` |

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
- **Le Mémographe** (`/#/memographe`): a digital twin measuring how fast the museum's collective
  memory fades — live gauge/curve, threshold alert with an automatic reaction, "Simuler un
  dépassement" — see `JURY_GUIDE_LAB.md`
- **Un bug dans la matrice**: 8 seeded anomalies across the site, discoverable through a hidden
  Carnet de l'enquêteur (`/#/carnet`) — see the dedicated section below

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

## Défi Ctrl+Alt+Lab

National-topic assumption (the brief left this blank): the project's own subject — a museum
narrated by a visitor whose memories of the future are fading — already reads as a direct
response to **"la mémoire collective et sa transmission."** Le Mémographe (`/#/memographe`) is
framed as that topic's missing connected object: the physical twin of the site's own fading-
memories mechanic.

- **Identity**: measures the "indice d'oubli" (0–100) salle par salle; installed in the entrance
  hall; a "matériel prévu" block clearly labelled as not existing yet (ESP32-C3, ambient
  noise/presence/temperature sensors, solar + LiFePO4, LoRaWAN).
- **Simulation** (`src/lab/signal.js`, pure, seeded, 13 unit tests): an Ornstein–Uhlenbeck
  mean-reverting process + a slow cycle + exponentially-decaying spikes, clamped to [0, 100].
- **Thresholds with hysteresis** (normal/vigilance/alerte) so the state never flaps at a boundary.
- **Live display**: hand-written SVG gauge + a ~2-minute rolling curve, thresholds drawn and
  labelled, numeric value always shown as text, aria-live announcing state changes only.
- **Reaction**: a `role="alert"` banner, a one-shot non-repeating visual glitch (disabled under
  `prefers-reduced-motion`), and an automatic call to the existing `restore()` on the most faded
  future memory — logged in an on-page event journal. "Simuler un dépassement" triggers all of
  this within the same click.

See `JURY_GUIDE_LAB.md` for the 2-minute test walkthrough.

## Défi "Un bug dans la matrice" — document explicatif (à consulter après l'évaluation)

Huit anomalies volontaires, intégrées à la fiction (le narrateur à la mémoire défaillante) plutôt
que plaquées dessus — jamais dans les données qui pilotent une mécanique de jeu (bandit, croupier,
tri de la frise). Le registre complet, unique source de vérité, vit dans
`src/glitch/anomalies.js` (7 tests d'intégrité) ; le document détaillé complet est généré par
`npm run report:glitch` dans [`docs/ANOMALIES.md`](./docs/ANOMALIES.md). Le tableau ci-dessous
est le même, pour un accès rapide — **le site lui-même ne mentionne ce document nulle part.**

| # | id | Genre | Où |
|---|----|-------|-----|
| 1 | `jwst-year` | Information affichée | Carte vs récit de l'exposition « Le télescope spatial James Webb » |
| 2 | `semaine-chronology` | Narratif | Récit de « La semaine de quatre jours généralisée » (2032) |
| 3 | `room-count` | Information affichée | Mot de bienvenue du Guide du musée |
| 4 | `salle-sept` | Comportemental | Lien du Guide du musée vers « Salle 7 » |
| 5 | `arnm-future-tense` | Narratif | Récit des « vaccins à ARN messager » (2020, réalité) |
| 6 | `smartphone-blur` | Visuel | Carte du « smartphone tactile » (2007, réalité) |
| 7 | `fusion-audio` | Audio | Audioguide du « premier gain net en fusion » (2022) |
| 8 | `footer-clock` | Visuel | Horloge du pied de page |

Playability: a hidden **Carnet de l'enquêteur** (`/#/carnet`, not in the nav — revealed by the
Guide du musée after 3 exhibits are opened, or reachable directly) gives two escalating hint
tiers per anomaly (the second costs 1 jeton) and a 3-choice quiz; a correct answer awards +2
jetons through the existing casino context and marks progress ("x/8").

## Team
- [names]

## Défis
- [list the challenges entered]
