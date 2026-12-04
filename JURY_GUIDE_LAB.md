# Défi Ctrl+Alt+Lab — Le Mémographe

Bonjour,

Voici notre réponse au défi Ctrl+Alt+Lab (objet connecté & jumeau numérique), intégrée dans
notre projet principal : **Le Musée des Réussites de l'Humanité 2006–2046**.

**Hypothèse sur le sujet national 2026 :** le champ du sujet national ne nous avait pas été
précisé pour cet exercice. Le sujet propre de notre projet — un musée raconté par un visiteur
dont les souvenirs du futur s'effacent — se lit déjà comme une réponse directe à l'enjeu de
**la mémoire collective et de sa transmission**. Le Mémographe est pensé comme l'objet connecté
manquant de ce sujet-là : le pendant physique du mécanisme de souvenirs qui s'effacent, déjà
présent partout ailleurs sur le site.

## Où trouver l'objet et comment le tester en 2 minutes

1. Ouvrez **https://musee-2046-nine.vercel.app/#/memographe** (lien aussi dans la navigation —
   « 🔬 Mémographe » — et sur la page d'accueil).
2. En haut de la page : la **fiche d'identité** complète (ce qu'il mesure, où il est installé,
   pourquoi c'est utile) et le bloc **« Matériel prévu »**, clairement marqué comme n'existant
   pas encore — c'est une simulation logicielle, pas un vrai capteur.
3. Dans « Mesure en direct » : une **jauge** et une **courbe** mettent à jour la mesure en temps
   réel, avec les seuils de vigilance et d'alerte dessinés et étiquetés. La valeur chiffrée est
   toujours affichée en texte à côté.
4. Cliquez sur **« ⚠️ Simuler un dépassement »** : une bannière d'alerte apparaît immédiatement
   (même clic, pas d'attente), un bref effet visuel se déclenche, et le **Journal des
   évènements** en bas de page enregistre l'action — avec le nom de l'exposition « souvenir du
   futur » restaurée automatiquement.
5. Cliquez sur **« ↺ Réinitialiser la simulation »** pour repartir de zéro.
6. Repli sur `prefers-reduced-motion` : si cette préférence est activée dans votre système,
   l'effet visuel de l'alerte ne se joue pas (seule la bannière textuelle reste).

## Identité de l'objet

- **Nom :** Le Mémographe (identifiant capteur `MG-1-COM-003`).
- **Ce qu'il mesure :** l'« indice d'oubli » collectif, de 0 à 100, salle par salle.
- **Installé :** dans le hall, salle Communication & Savoir — point de passage de toutes les
  visites.
- **Pourquoi c'est utile :** savoir *quand* un souvenir collectif commence réellement à
  s'effacer permet d'agir avant qu'il ne soit trop tard — ici, en restaurant automatiquement
  l'exposition la plus menacée.
- **Matériel prévu** (n'existe pas encore) : microcontrôleur ESP32-C3 ; capteurs de niveau
  sonore ambiant, de présence infrarouge (affluence) et de température/hygrométrie — trois
  proxys crédibles de « combien on parle encore de ce souvenir » ; boîtier bois recyclé ;
  alimentation solaire + batterie LiFePO4 ; liaison LoRaWAN basse consommation.

## Comment les données sont simulées

Tout vit dans `src/lab/signal.js` — des fonctions pures, sans React, avec un générateur
pseudo-aléatoire seedé (mulberry32) pour que les tests soient entièrement déterministes :

1. **Un cycle lent** représentant le rythme de fréquentation du musée (compressé à ~3 minutes
   pour une démo en direct — un vrai appareil utiliserait un cycle de 24h ; c'est la seule
   licence artistique du modèle, documentée dans le code plutôt que cachée).
2. **Un bruit à retour à la moyenne** (processus d'Ornstein–Uhlenbeck) : la valeur dérive
   doucement, tirée vers une base mobile plutôt que de sauter au hasard — ce qui donne des
   mesures qui se succèdent comme un vrai capteur, pas des lancers de dés.
3. **Des pics occasionnels** qui se dissipent exponentiellement, comme un évènement réel
   (un groupe qui part d'un coup) plutôt que de disparaître instantanément.

Les seuils (normal / vigilance / alerte) utilisent une **hystérésis** : entrer dans un niveau
demande une valeur plus haute que celle nécessaire pour en sortir, pour que l'état ne batte
jamais entre deux niveaux pile à la frontière. 13 tests unitaires couvrent le déterminisme, le
maintien dans l'intervalle [0, 100], le retour à la moyenne, la décroissance des pics,
l'absence de battement et le dépassement forcé.

## Réaction au dépassement de seuil

Au passage en « alerte » (naturellement ou via « Simuler un dépassement ») :

1. Une bannière `role="alert"` s'affiche.
2. Un bref effet visuel se joue une seule fois (jamais répété, donc jamais un risque de
   flash) — désactivé sous `prefers-reduced-motion`.
3. Une **action automatique dans le musée** : appel à la fonction `restore()` déjà existante
   (`src/memory.jsx`) sur le souvenir du futur le plus menacé — couplage minimal, le mécanisme
   de souvenirs qui s'effacent lui-même n'est jamais modifié.
4. L'action est inscrite, horodatée, dans le Journal des évènements de la page.

## Lancer le projet

```bash
npm install
npm run dev
npm test
```

Site en ligne : **https://musee-2046-nine.vercel.app/#/memographe**

Merci pour votre lecture, et bonne chance à toutes les équipes !
