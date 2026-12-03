# Défis Nuit de l'Info adressés

En plus du sujet principal, nous avons choisi de viser les défis suivants,
sélectionnés pour leur cohérence avec une application 100 % statique
(React + Vite, aucun backend) et avec l'univers du musée.

## ✅ Implémentés

### EROOM (sobriété numérique)
Chaque page est désormais chargée en *lazy loading* (`React.lazy` +
`Suspense`), avec un vrai découpage en chunks par route. Le badge 🌱 en
bas de chaque page affiche, en direct et mesuré (API Resource Timing,
jamais simulé), le poids réel transféré à chaque navigation. Comme
l'application est une SPA (HashRouter), changer de salle après le premier
chargement ne retélécharge rien : la preuve s'affiche à l'écran.
→ `src/components/EcoBadge.jsx`

### Litha Coffee Loading
Animation de chargement thématique (« Restauration du souvenir… »),
affichée pendant le chargement de chaque chunk de route. Conçue comme un
composant autonome : aucune prop ne dépend des données du musée, seules
deux variables CSS (`--accent`, `--future`) suffisent à la réthémer, et le
`prefers-reduced-motion` est géré en interne.
→ `src/components/MemoryLoader.jsx`

### Ctrl+Alt+Lab (objet connecté & jumeau numérique)
L'exposition « La renaissance des récifs coralliens » (2038) intègre un
jumeau numérique en direct : une bouée de surveillance simulée affiche
température, pH et santé du corail qui évoluent en temps réel, avec une
alerte déclenchée en cas de stress thermique — données simulées mais
logique réaliste (marche aléatoire + relation stress/température).
→ `src/components/DigitalTwin.jsx`

### All in sur l'expérience utilisateur (mécanique façon casino)
« 🎰 Hasard temporel » sur la page d'accueil : une roulette qui défile
à vitesse décroissante parmi les expositions avant de s'arrêter sur l'une
d'elles et de l'ouvrir. Aucun enjeu réel, purement ludique.
→ `src/components/TimeRoulette.jsx`

### Bug dans la matrice
Trois incohérences volontaires glissées dans le contenu réel (pas dans le
mécanisme de jeu), documentées séparément pour ne jamais être corrigées
par erreur — et qui prolongent la fiction du narrateur à la mémoire
défaillante.
→ `BUGS_INTENTIONNELS.md`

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
