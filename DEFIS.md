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
Animation de chargement thématique (« Le musée se matérialise… »),
affichée une fois à l'arrivée sur le site (le temps que l'image de fond
et les polices se stabilisent) — plus en Suspense par route depuis le
durcissement d'EROOM ci-dessus, mais le composant reste conçu comme
autonome : aucune prop ne dépend des données du musée, seules deux
variables CSS (`--accent`, `--future`) suffisent à la réthémer, et le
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
