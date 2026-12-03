# Musée des Réussites de l'Humanité 2006–2046

Nuit de l'Info 2026 — main subject: "votre musée des réussites de l'Humanité".

We came back from 2046 and our memories are fading. This museum shows inventions and discoveries
from 2006 to 2046, sorted into themed rooms. Future exhibits ("souvenirs du futur") slowly blur
until a visitor opens them to restore them.

## Run locally

```bash
npm install
npm run dev
npm test     # vitest — bandit.js and croupier.js unit tests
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
| `src/index.css` | All styles |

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
