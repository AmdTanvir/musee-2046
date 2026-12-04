# Défi CGI « Casino » — Le Casino du Temps

Bonjour,

Voici notre réponse au défi CGI, intégrée dans notre projet principal : **Le Musée
des Réussites de l'Humanité 2006–2046**.

## Où se trouve la fonctionnalité et comment l'utiliser

Tout est accessible directement depuis le site, aucune installation nécessaire pour
le jury.

1. Ouvrez le site : **https://musee-2046-nine.vercel.app**
2. Un compteur de **jetons de mémoire** 🪙 apparaît en permanence dans l'en-tête
   (vous commencez avec 10 jetons). Juste à côté, choisissez votre avatar (♠ ♥ ♦ ♣).
3. Parcourez le musée normalement (**https://musee-2046-nine.vercel.app/#/salles**) : ouvrir une
   exposition pour la première fois rapporte +1 jeton ; écouter l'audioguide
   rapporte +1 jeton (une seule fois par exposition) ; cliquer sur « J'ai aimé »
   renforce l'IA (voir plus bas).
4. Sur une carte d'exposition « souvenir du futur » qui s'efface, un bouton
   **« Miser 1 jeton pour restaurer »** apparaît — une alternative rapide à
   l'ouverture complète de la page.
5. Allez sur **https://musee-2046-nine.vercel.app/#/roulette** — l'entrée du **Casino du Temps**, avec
   ses trois tables (Roulette, Croupier, Historique). Cliquez sur « 🎡 Tourner la
   roue » : la roue choisit une salle (en apparence au hasard, en réalité guidée
   par une IA, voir ci-dessous) et lance une visite guidée de 3 expositions de
   cette salle. Dépliez « 🎙️ Pourquoi cette salle ? » pour voir l'IA expliquer
   ses probabilités en direct.
6. Depuis le Casino, cliquez sur la table « Le Croupier » pour rejoindre
   **https://musee-2046-nine.vercel.app/#/croupier** — « Vrai ou Futur ? » : le croupier tire une carte
   et annonce un fait (vrai ou bluffé), vous misez 1 à 3 jetons sur « Il dit
   vrai » ou « Il bluffe », la carte se retourne (effet 3D) pour révéler la
   réponse.
7. La table « Historique » (**https://musee-2046-nine.vercel.app/#/historique**) retrace vos tours de
   roue et vos manches contre le croupier (nombre de parties, taux de victoire,
   salle favorite) — gardé uniquement sur votre appareil.

## Mécanique casino choisie et valeur apportée

Nous avons choisi une **roulette** (choix de salle pondéré façon roue de casino)
et un **jeu de cartes avec mise** (« Vrai ou Futur ? »), tous deux construits
autour d'une monnaie interne sans valeur réelle : le **jeton de mémoire**. Aucun
vocabulaire d'argent réel (jamais d'euros), aucun achat possible.

La valeur réelle pour le visiteur : la roulette lui fait découvrir des
expositions qu'il n'aurait pas choisies lui-même, tout en se personnalisant à ses
goûts au fil de la visite. Le jeu du croupier transforme l'apprentissage de faits
réels/futurs en un moment ludique de pari, et pousse doucement le visiteur vers
les salles qu'il connaît le moins bien — **la maison veut que vous appreniez, pas
que vous perdiez** : si vos jetons tombent à 0, le croupier vous en offre 3 de
plus plutôt que de vous bloquer. C'est notre détournement principal du cliché
« la maison gagne toujours ».

## Comment l'IA intervient

Deux IA distinctes, toutes deux de vraies implémentations statistiques (pas de
décor), tournant entièrement dans le navigateur — aucun appel à un service
tiers, aucune clé d'API, aucune donnée qui sort de l'appareil du visiteur :

1. **`src/casino/bandit.js`** — un *bandit manchot à plusieurs bras* (multi-armed
   bandit) avec échantillonnage de Thompson, implémenté à la main : chaque salle
   est un « bras » avec une croyance Beta(α, β), mise à jour à chaque signal
   d'intérêt réel (exposition ouverte, 15s passées dessus, audioguide écouté,
   « J'ai aimé »). L'échantillonnage Beta/Gamma est écrit nous-mêmes
   (Box-Muller + Marsaglia-Tsang), sans bibliothèque de stats. `getWeights()`
   donne l'estimation affichée dans le panneau « Pourquoi cette salle ? » ;
   `selectArm()` est la vraie décision de la roue, qui garde toujours une part
   d'exploration. 19 tests unitaires (PRNG seedé, déterministes).
2. **`src/casino/croupier.js`** — le croupier adaptatif de « Vrai ou Futur ? »
   réutilise le même échantillonneur Beta pour modéliser votre niveau par salle
   et par type d'exposition (réel/futur). Il choisit les cartes dans vos points
   faibles (`pickWeakestRoom`) et ajuste son taux de bluff selon votre maîtrise
   (`getBluffRate`, borné à [15 %, 85 %] pour rester juste). Ses répliques sont
   toutes écrites à l'avance par l'équipe, dans ce même fichier — aucune
   génération externe, aucune IA tierce. 15 tests unitaires.
3. **`src/search/query.js`** — un troisième point de contact, plus discret : la
   palette de commandes (`Ctrl`/`Cmd`+`K`) comprend des requêtes en langage
   naturel comme « énergie après 2030 » ou « futur espace » (honnêtement, pas
   un LLM : un parseur de mots-clés et de dates, 15 tests unitaires), et
   `src/search/search.js` donne un badge « Recommandé » aux expositions de la
   salle que le bandit de la Roulette estime actuellement la plus proche de
   vos goûts — la recherche profite donc elle aussi de ce que le bandit a
   appris, sans jamais remplacer une vraie correspondance textuelle.

## Liste complète des références Casino bonus

1. **404 personnalisée** — allez sur une URL inexistante (ex.
   **https://musee-2046-nine.vercel.app/#/n-importe-quoi**) : « Rien ne va plus… cette salle n'existe
   pas », avec une mini-roue qui vous envoie vers une vraie exposition.
   (`src/pages/NotFound.jsx`)
2. **Code Konami** — tapez ↑ ↑ ↓ ↓ ← → ← → B A n'importe où sur le site (clavier
   uniquement) : une animation « JACKPOT 2046 » apparaît et débloque une
   exposition secrète (« Le Code Secret », 🕹️), auparavant invisible dans
   toutes les salles et listes. (`src/casino/useKonamiCode.js`,
   `src/data/exhibits.json` → `konami-2046`)
3. **Mode Tapis vert** — bouton « 🟩 Tapis vert » à côté du contraste élevé, dans
   l'en-tête : thème vert feutre et or (variables CSS uniquement), contrastes
   vérifiés.
4. **Avatars thématiques** — choisissez ♠ ♥ ♦ ♣ à côté du compteur de jetons.
5. **Sons** — clink de jetons, tic-tac de la roue, victoire/défaite, jackpot —
   générés avec la Web Audio API (aucun fichier audio). Désactivés par défaut,
   bouton « 🔇/🔊 Sons » dans l'en-tête.
6. **Mise au hasard** — bouton « 🎲 Mise au hasard » dans l'en-tête, vous envoie
   sur une exposition aléatoire depuis n'importe quelle page.
7. **Texte de transition** — « Les jeux sont faits… » pendant que la roue tourne.
8. **Mascotte croupier** — un petit SVG de croupier (`CroupierMascot.jsx`),
   présent sur les pages Roulette/Croupier, qui sert aussi d'icône au guide du
   musée (bouton en bas à droite de chaque page).

## Lancer le projet

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # vitest — 34 tests (bandit.js + croupier.js)
npm run build
npx oxlint src  # et npx oxlint api
```

Site en ligne : **https://musee-2046-nine.vercel.app**

Merci pour votre lecture, et bonne chance à toutes les équipes !
