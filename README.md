# Musée des Réussites de l'Humanité 2006–2046

Nuit de l'Info 2026 — main subject: "votre musée des réussites de l'Humanité".

We came back from 2046 and our memories are fading. This museum shows inventions and discoveries
from 2006 to 2046, sorted into themed rooms. Future exhibits ("souvenirs du futur") slowly blur
until a visitor opens them to restore them.

## Run locally

```bash
npm install
npm run dev
```

## Project layout

| Path | What it is |
|---|---|
| `src/data/rooms.json` | Museum rooms |
| `src/data/exhibits.json` | Exhibits: add new ones here, no code needed |
| `src/pages/` | One file per page (Home, Rooms, Room, Exhibit, Timeline, Legal) |
| `src/components/ExhibitCard.jsx` | Exhibit card used in rooms and timeline |
| `src/memory.jsx` | The "fading memories" mechanic |
| `src/index.css` | All styles |

## Features
- Themed rooms, exhibit pages, 2006–2046 timeline slider
- Fading memories mechanic for future exhibits
- Audio-guide (browser text-to-speech)
- Accessibility: skip link, keyboard navigation, visible focus, high-contrast and large-text toggles, reduced motion
- No cookies, no tracking, no external assets

## Team
- [names]

## Défis
- [list the challenges entered]
