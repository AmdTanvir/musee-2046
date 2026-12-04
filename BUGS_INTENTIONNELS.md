# Bugs intentionnels — défi « Bug dans la matrice »

> **Document historique, remplacé.** Le défi dispose désormais d'un
> registre complet et testé de 8 anomalies, documenté dans
> `docs/ANOMALIES.md` (généré depuis `src/glitch/anomalies.js` — voir
> le README, section « Défi Un bug dans la matrice »). L'incohérence
> n°1 ci-dessous (`jwst-2021`) est reprise telle quelle dans ce nouveau
> registre ; ce fichier reste comme trace de l'intention d'origine.

Notre musée est raconté par un visiteur dont les souvenirs du futur s'effacent
(voir le mécanisme `memory.jsx`). Nous avons poussé cette idée un cran plus
loin : certains souvenirs du **passé réel** sont eux aussi légèrement
corrompus — un clin d'œil au principe du défi, intégré à la fiction plutôt
que plaqué dessus.

Une seule incohérence volontaire reste de cette première version, toujours
active et désormais suivie dans le nouveau registre :

1. **`jwst-2021`** (télescope spatial James Webb) — le champ `year` affiche
   **2022**, mais le texte du récit dit « lancé fin **2021** » (date réelle
   exacte : 25 décembre 2021). La carte et l'histoire se contredisent.

Les deux autres erreurs de contenu qui figuraient ici (le nombre de
radiotélescopes de l'EHT, l'ancienneté du jeu de go) n'appartenaient à
aucun registre suivi et n'étaient plus vérifiables une fois ce fichier
oublié : elles ont été corrigées dans `src/data/exhibits.json` pour ne
pas laisser traîner une incohérence non documentée, indiscernable d'un
vrai bug.
