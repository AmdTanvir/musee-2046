# Défis Nuit de l'Info adressés

En plus du sujet principal, nous avons choisi de viser les défis suivants,
sélectionnés pour leur cohérence avec une application 100 % statique
(React + Vite, aucun backend) et avec l'univers du musée.

## ✅ Implémentés

### EROOM (sobriété numérique)

**Règle exacte du défi :** « le poids d'une page doit être inférieur ou
égal aux deux tiers de celui de la précédente », avec une information
visible sur tout le parcours suivant le poids total de la session et
celui de la page courante, un seuil minimum engagé, et une première page
non artificiellement gonflée.

**Notre engagement :** aucune page suivant la première ne dépassera
jamais **1 Ko** transféré — en pratique, elle n'en transfère aucun.

**Comment, et pourquoi c'est garanti, pas juste mesuré :** on a d'abord
tenté le *lazy loading* par route (`React.lazy`), mais en testant le
parcours naturel Accueil → Salles → une Salle → une Œuvre → Frise, le
poids montait entre deux étapes (0,35 Ko → 0,79 Ko) au lieu de baisser —
le chunk d'une page dépend de quels composants partagés une autre page a
déjà fait charger, ce qui ne garantit rien pour un ordre de visite
arbitraire. On a donc supprimé le découpage par route : tout le code de
page est désormais dans un seul bundle statique (`src/App.jsx`). Résultat :
il n'y a plus qu'un seul coût réseau, celui de la première page, et
**chaque navigation suivante, dans n'importe quel ordre, coûte exactement
0 octet** — mesuré par l'API Resource Timing, jamais simulé. 0 ≤ 2/3 ×
(n'importe quelle valeur positive) est toujours vrai, avec la marge
maximale possible.

**Poids réel de la première page (non gonflée) :** HTML 0,4 Ko + CSS
2,1 Ko + JS 90,3 Ko (React + React Router + tout le code de l'appli) +
image de fond 292,9 Ko (compressée, voir section Design) = **385,7 Ko**.
Ce poids est honnête : c'est le coût réel du framework et d'un choix de
design assumé, pas du remplissage artificiel ajouté pour gonfler la
base de comparaison.

→ `src/components/EcoBadge.jsx` (affichage live), `src/App.jsx` (garantie
architecturale)

### Litha Coffee Loading
Le vrai cahier des charges de ce défi (lu en entier, pas seulement
résumé) demande bien plus qu'un loader React : un **package npm publié**,
une machine à café animée aux couleurs Litha Espresso, un mode
indéterminé ET une vraie progression 0-100 %, une démo en ligne, un
README, une vidéo de 60s — un livrable à part entière, pas une feature
du site musée.

→ **`packages/litha-coffee-loader/`** — package JS vanilla,
zéro dépendance, publié prêt pour `npm publish` (ESM + CJS + UMD via
esbuild), 8 tests automatisés (vitest + jsdom, y compris contre le
bundle UMD final, pas juste la source), accessible (`role="dialog"`,
focus trap, `prefers-reduced-motion`), 3 boissons, couleurs et messages
personnalisables. Démo en ligne : `public/litha-coffee-loader/` (servie
automatiquement par le déploiement du site principal).

Reste à faire par l'équipe (nécessite vos accès, pas quelque chose que
je peux faire) : `npm publish` depuis ce dossier (login npm requis) et
la vidéo de démonstration de 60s. L'URL de démo (déjà en ligne) est
renseignée dans le README du package.

Le petit écran « Le musée se matérialise… » (`src/components/MemoryLoader.jsx`)
reste dans le site principal comme à-côté sympa, mais ne prétend plus
répondre à ce défi — gardé par honnêteté historique, pas par confusion.

### Ctrl+Alt+Lab (objet connecté & jumeau numérique)
Soumission principale : **Le Mémographe** (`/#/memographe`), un capteur
imaginé mesurant l'« indice d'oubli » collectif du musée — fiche
d'identité complète, matériel prévu clairement marqué comme fictif,
simulation crédible (cycle + bruit à retour à la moyenne + pics qui se
dissipent, `src/lab/signal.js`, 13 tests unitaires), seuils avec
hystérésis, jauge et courbe SVG en direct, bannière d'alerte, et une
réaction automatique (restauration du souvenir du futur le plus
menacé). Voir `JURY_GUIDE_LAB.md` pour le détail.

Une première version, plus modeste, existe toujours dans l'exposition
« La renaissance des récifs coralliens » (2038) : une bouée de
surveillance simulée (température, pH, santé du corail) avec alerte en
cas de stress thermique.
→ `src/lab/`, `src/pages/Memographe.jsx` · `src/components/DigitalTwin.jsx`

### All in sur l'expérience utilisateur (défi CGI « Casino »)
**Le Casino du Temps** (`/#/roulette`) : une roulette pondérée par un bandit
manchot à bras multiples (Thompson Sampling, implémenté à la main, 19 tests)
qui apprend vos goûts et choisit la salle de la visite guidée, et un croupier
adaptatif (`src/casino/croupier.js`, 15 tests) qui joue « Vrai ou Futur ? »
contre vous en ciblant vos points faibles et en ajustant son taux de bluff à
votre niveau. Monnaie interne uniquement (jeton de mémoire), aucun enjeu réel.
Panneau « Pourquoi cette salle ? » explicable, table « Historique » des tours
de roue et manches. Détail complet, mécanique de bluff, et liste des
références bonus (404 thématique, Konami code, Mode Tapis vert, etc.) :
voir `JURY_GUIDE_CGI.md`.
→ `src/casino/`, `src/pages/Roulette.jsx`, `src/pages/Croupier.jsx`,
`src/pages/Historique.jsx`

La page d'accueil et le 404 gardent en plus un petit bonus plus modeste,
« 🎰 Hasard temporel » (`src/components/TimeRoulette.jsx`) — une roulette qui
défile et ouvre une exposition au hasard — mais ce n'est pas la soumission
principale de ce défi.

### Bug dans la matrice
Huit anomalies volontaires (information affichée, narratif, visuel,
comportemental, audio), toutes glissées dans le contenu et la
présentation — jamais dans les données qui pilotent le jeu (bandit,
croupier, tri de la frise). Registre unique testé
(`src/glitch/anomalies.js`, 7 tests d'intégrité), document explicatif
généré automatiquement (`npm run report:glitch` → `docs/ANOMALIES.md`,
à consulter après évaluation), et un Carnet de l'enquêteur caché
(`/#/carnet`) avec indices à deux paliers et petit quiz pour confirmer
chaque observation.
→ `src/glitch/`, `docs/ANOMALIES.md` · ancienne version : `BUGS_INTENTIONNELS.md`

### Frugal AI Challenge 2026
« 🧭 Guide du musée », disponible sur toutes les pages : répond aux
questions (salle, année, mot-clé) par simple correspondance de mots-clés
sur les données déjà embarquées — zéro appel réseau, zéro poids de modèle,
fonctionne même hors-ligne puisqu'il n'a jamais eu besoin d'être en ligne.
Cohérent avec le « aucun cookie, aucun tracking, aucune ressource
externe » déjà affirmé dans le README.
→ `src/components/MuseumGuide.jsx`

### Cyber Escape Challenge
Salle secrète (🔒 dans le pied de page, `/salle-secrete`) : trois énigmes
à résoudre dans l'ordre pour « sécuriser » la salle contre la corruption
des souvenirs. La première énigme réutilise directement l'incohérence
JWST du défi « Bug dans la matrice » — deux défis qui se répondent l'un
l'autre plutôt que d'être juxtaposés. La troisième énigme (quelle salle a
le plus d'expositions) est calculée en direct depuis les vraies données,
jamais codée en dur.
→ `src/pages/Escape.jsx`

## 📝 À faire par l'équipe (hors code)

- **Pitch** (170–180s, sans diaporama)
- **Making-of automatisé** — capter/poster du contenu pendant la nuit
