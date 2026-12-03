# Bugs intentionnels — défi « Bug dans la matrice »

Notre musée est raconté par un visiteur dont les souvenirs du futur s'effacent
(voir le mécanisme `memory.jsx`). Nous avons poussé cette idée un cran plus
loin : certains souvenirs du **passé réel** sont eux aussi légèrement
corrompus — un clin d'œil au principe du défi, intégré à la fiction plutôt
que plaqué dessus.

Trois incohérences volontaires, à ne corriger sous aucun prétexte :

1. **`jwst-2021`** (télescope spatial James Webb) — le champ `year` affiche
   **2022**, mais le texte du récit dit « lancé fin **2021** » (date réelle
   exacte : 25 décembre 2021). La carte et l'histoire se contredisent.

2. **`trou-noir-2019`** (première photo d'un trou noir) — le récit affirme
   que l'image a été obtenue en combinant **« trois »** radiotélescopes.
   En réalité, l'Event Horizon Telescope en combinait environ huit.

3. **`alphago-2016`** (AlphaGo bat le champion du monde) — le récit parle de
   coups inédits en **« 5000 ans »** de pratique du jeu de go. Le jeu de go
   est généralement daté de 2500 à 4000 ans selon les sources — jamais 5000.

Ces trois détails sont repérables par un visiteur attentif (recoupement
simple avec des faits connus) mais ne cassent rien techniquement : ce sont
des erreurs de contenu, pas de code.
