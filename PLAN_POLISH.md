# Plan de polish — branche `feature/polish`

Baseline (avant toute modification) :
- `npm test` : 3 fichiers, 38 tests, tous verts.
- `npx oxlint src` / `npx oxlint api` : aucune erreur.
- `npm run build` : JS `index-BUH7XSeW.js` = 311.89 kB (gzip **100.66 kB**), CSS = 15.96 kB (gzip 4.25 kB).
- Budget pour ce chantier : croissance JS gzip ≤ ~15 kB → plafond ≈ **115.7 kB gzip**.

Tout le travail suit les contraintes dures du brief : aucune fonctionnalité "enterprise", aucun
découpage de code (pas de `React.lazy`/`import()`), aucune nouvelle dépendance de prod,
accessibilité non négociable, tout ce qui existe reste fonctionnel.

## Ordre d'implémentation (un commit par item)

1. **Design tokens + thèmes** (`src/index.css`) — consolider les variables existantes (couleur,
   espacement, rayons, ombres, échelle typographique, durées/easings de mouvement) en un seul
   bloc de tokens en tête de fichier. Ajouter un thème clair et un mode "système"
   (`prefers-color-scheme`), en plus du sombre actuel, du contraste élevé et du Tapis vert — tout
   en variables CSS. Un sélecteur de thème unique dans l'en-tête, persisté avec le `usePref`
   existant. Harmoniser boutons/cartes/panneaux/nav sur ces tokens.
2. **Micro-interactions** — élévation de carte au survol, indicateur de nav animé pour la route
   active, tooltips accessibles (survol ET focus, Escape ferme), feedback au clic sur les
   boutons. Transform/opacity uniquement. Réutilise le tilt 3D déjà présent sur `ExhibitCard`.
3. **Système de mouvement** — transition d'entrée de page, apparition échelonnée des grilles de
   cartes via un hook `useReveal` partagé (IntersectionObserver), compteur de jetons animé,
   ouverture/fermeture fluide des `<details>` (panneau « Pourquoi cette salle ? », etc.). Tout
   respecte `prefers-reduced-motion`.
4. **Palette de commandes** (`Ctrl/Cmd+K` + bouton visible dans l'en-tête) — recherche globale
   (expositions, salles, pages), correspondance floue sur titre/résumé/année/salle, navigation
   clavier complète, actions rapides (Casino, hasard, thème, sons).
5. **Recherche en langage naturel** (`src/search/query.js`, pur, testé) — parse des requêtes
   comme « énergie après 2030 » en filtres (salle, réel/futur, année). Si ça s'intègre proprement,
   un badge « recommandé » basé sur les poids du bandit existant.
6. **Favoris + récemment consultés + raccourcis clavier** — tout en `localStorage` (try/catch,
   comme l'existant). `?` ouvre l'aide raccourcis ; `g s` / `g f` / `g c` / `r`.
7. **Notifications** — un système de toasts (contexte + région `aria-live="polite"`), utilisé
   uniquement pour de vrais événements (jetons, restauration, favoris, jackpot, repli IA).
8. **États** — états vides sobres (aucun favori, aucun résultat), 404 existante conservée,
   error boundary avec écran de récupération thématique « Rien ne va plus ».

## Fichiers touchés (prévisionnel)
- `src/index.css` (tokens, thèmes, nouveaux composants visuels)
- `src/App.jsx` (thème, palette, raccourcis, toasts, error boundary, favoris sur Home)
- `src/hooks/useReveal.js`, `src/hooks/useReducedMotion.js` (nouveaux, partagés)
- `src/search/query.js` + `src/search/test/query.test.js` (nouveau, pur)
- `src/components/CommandPalette.jsx` (nouveau)
- `src/favourites/favourites.js` + test, `src/favourites/useFavourites.js` (nouveau)
- `src/favourites/recent.js` + test (nouveau)
- `src/toast/ToastContext.jsx` (nouveau)
- `src/components/ErrorBoundary.jsx`, `src/components/ShortcutsHelp.jsx` (nouveaux)
- `src/components/ExhibitCard.jsx`, `src/pages/Rooms.jsx`, `src/pages/Home.jsx`,
  `src/pages/Exhibit.jsx`, `src/pages/Legal.jsx`, `README.md`, `JURY_GUIDE_CGI.md` (mise à jour)

## Ce qui sera coupé plutôt que livré à moitié
Si un item de la liste n'est pas solide (tests verts, build propre, vérifié visuellement) au
moment où le reste est prêt, il sera retiré de la branche plutôt que mergé en l'état — voir le
rapport final pour ce qui a réellement été livré.
