# Document explicatif — Défi « Un bug dans la matrice »

> Généré automatiquement depuis `src/glitch/anomalies.js` par
> `npm run report:glitch` — ne pas éditer ce fichier à la main, il
> serait écrasé. Modifiez le registre, puis régénérez.
>
> **À consulter après l'évaluation uniquement.** Ce document liste les
> réponses ; le site ne le mentionne nulle part.

Nombre d'anomalies volontaires : **8**.

Chacune est intégrée à la fiction du musée (un narrateur dont la mémoire
flanche) plutôt que plaquée dessus : le Guide du musée lui-même glisse
parfois un « J'ai un doute… », et un Carnet de l'enquêteur caché
(`/#/carnet`, atteint après 3 expositions ouvertes ou par URL directe)
propose des indices à deux paliers puis un petit quiz à 3 choix pour
confirmer chaque observation.

| # | id | Genre | Où |
|---|----|-------|-----|
| 1 | `jwst-year` | Information affichée | La carte et la fiche de l'exposition « Le télescope spatial James Webb » |
| 2 | `semaine-chronology` | Narratif | Le récit de l'exposition « La semaine de quatre jours généralisée » (2032) |
| 3 | `room-count` | Information affichée | Le mot de bienvenue du Guide du musée (bouton flottant, en bas à droite) |
| 4 | `salle-sept` | Comportemental | Un lien proposé par le Guide du musée vers « Salle 7 » |
| 5 | `arnm-future-tense` | Narratif | Le récit de l'exposition « Les vaccins à ARN messager » (2020, réalité) |
| 6 | `smartphone-blur` | Visuel | La carte de l'exposition « Le smartphone tactile » (2007, réalité) |
| 7 | `fusion-audio` | Audio | L'audioguide de l'exposition « Le premier gain net en fusion » (2022) |
| 8 | `footer-clock` | Visuel | L'horloge discrète en bas de chaque page (pied de page) |

---

### 1. `jwst-year` — Information affichée

- **Où :** La carte et la fiche de l'exposition « Le télescope spatial James Webb »
- **Ce que c'est :** La carte affiche l'année 2022, mais le récit de la même exposition dit « lancé fin 2021 » — une contradiction entre deux informations affichées côte à côte.
- **Intention :** Teste si la visiteuse ou le visiteur recoupe une donnée affichée deux fois sur la même page, plutôt que de ne lire que l'un des deux champs.
- **Question du Carnet :** « D'après le récit lui-même, quand le télescope James Webb a-t-il vraiment été lancé ? »
  - Réponse attendue : **Fin 2021**
  - Autres choix proposés : « Fin 2022 », « Début 2023 »

---

### 2. `semaine-chronology` — Narratif

- **Où :** Le récit de l'exposition « La semaine de quatre jours généralisée » (2032)
- **Ce que c'est :** Son récit (2032) présente « la semaine des communs » comme une pratique déjà bien ancrée — or cette autre exposition, « La semaine des communs », est elle-même datée de 2041, soit neuf ans plus tard.
- **Intention :** Une impossibilité chronologique discrète : il faut connaître (ou aller vérifier) la date d'une deuxième exposition pour la repérer — pousse à naviguer entre les salles plutôt qu'à lire un seul souvenir isolément.
- **Question du Carnet :** « Quelle exposition raconte un futur qui dépend de quelque chose arrivé plus tard que lui ? »
  - Réponse attendue : **La semaine de quatre jours généralisée (2032)**
  - Autres choix proposés : « La bio-impression d'organes de routine (2033) », « La première centrale à fusion connectée (2035) »

---

### 3. `room-count` — Information affichée

- **Où :** Le mot de bienvenue du Guide du musée (bouton flottant, en bas à droite)
- **Ce que c'est :** Le Guide du musée évoque « nos 7 salles » dans son message d'accueil, alors que le musée en compte réellement 6 partout ailleurs sur le site (Salles, Frise, navigation).
- **Intention :** Un chiffre qui se contredit d'une page à l'autre — justifié dans la fiction par la mémoire défaillante du guide lui-même, et sert d'indice vers l'anomalie « Salle 7 ».
- **Question du Carnet :** « Combien de salles compte vraiment le musée ? »
  - Réponse attendue : **6**
  - Autres choix proposés : « 7 », « 8 »

---

### 4. `salle-sept` — Comportemental

- **Où :** Un lien proposé par le Guide du musée vers « Salle 7 »
- **Ce que c'est :** Le Guide du musée propose un lien vers une « Salle 7 » qui n'existe dans aucune donnée du site ; le suivre affiche une variante spéciale de la page « Rien ne va plus » (404), avec un indice qui renvoie vers Le Code Secret (l'exposition débloquée par le code Konami).
- **Intention :** Un comportement de navigation délibérément cassé, mais qui ne mène jamais dans une impasse : il referme la boucle avec un autre easter egg du site plutôt que d'être un cul-de-sac.
- **Question du Carnet :** « Que se passe-t-il vraiment si on essaie de rejoindre la « Salle 7 » ? »
  - Réponse attendue : **Une page « Rien ne va plus » spéciale apparaît, avec un indice**
  - Autres choix proposés : « Une salle secrète inédite s'ouvre », « Le site redirige vers la page Mentions légales »

---

### 5. `arnm-future-tense` — Narratif

- **Où :** Le récit de l'exposition « Les vaccins à ARN messager » (2020, réalité)
- **Ce que c'est :** Bien que classée « Réalité », la dernière phrase de son récit est narrée au futur, comme le serait un « souvenir du futur » — une voix narrative qui ne devrait pas se tromper d'époque.
- **Intention :** Fait toucher du doigt, dans le texte même, le flou que la fiction installe entre passé et futur — une incohérence de ton, pas de date.
- **Question du Carnet :** « Quelle exposition « réelle » glisse une phrase conjuguée au futur, comme un souvenir qui n'est pas encore arrivé ? »
  - Réponse attendue : **Les vaccins à ARN messager (2020)**
  - Autres choix proposés : « L'Accord de Paris (2015) », « Le smartphone tactile (2007) »

---

### 6. `smartphone-blur` — Visuel

- **Où :** La carte de l'exposition « Le smartphone tactile » (2007, réalité)
- **Ce que c'est :** Bien que réelle (et donc censée ne jamais s'effacer), sa carte apparaît légèrement floutée, comme un "souvenir du futur" en train de disparaître — un effet purement visuel, sans toucher au mécanisme réel des souvenirs qui s'effacent.
- **Intention :** Un souvenir réel qui a l'air de s'effacer alors qu'il ne le devrait pas, pour suggérer que même le passé n'est plus tout à fait sûr dans la mémoire du narrateur.
- **Question du Carnet :** « Quel souvenir, pourtant bien réel, apparaît flou comme s'il s'effaçait ? »
  - Réponse attendue : **Le smartphone tactile (2007)**
  - Autres choix proposés : « L'édition génétique CRISPR (2012) », « AlphaGo bat le champion du monde (2016) »

---

### 7. `fusion-audio` — Audio

- **Où :** L'audioguide de l'exposition « Le premier gain net en fusion » (2022)
- **Ce que c'est :** L'audioguide (synthèse vocale) prononce « 2023 » alors que la carte et le texte affichent bien 2022 — une incohérence qui ne s'entend qu'en écoutant, pas en lisant.
- **Intention :** Étend l'enquête au canal audio, pour qu'elle ne se joue pas uniquement avec les yeux.
- **Question du Carnet :** « Pour quelle exposition l'audioguide prononce-t-il une année différente de celle affichée ? »
  - Réponse attendue : **Le premier gain net en fusion (2022)**
  - Autres choix proposés : « La première photo d'un trou noir (2019) », « Les vaccins à ARN messager (2020) »

---

### 8. `footer-clock` — Visuel

- **Où :** L'horloge discrète en bas de chaque page (pied de page)
- **Ce que c'est :** L'horloge du pied de page avance normalement la plupart du temps, mais revient brièvement en arrière pendant quelques secondes à intervalles réguliers — un petit accroc dans le temps, à l'image du musée lui-même.
- **Intention :** Un glitch purement temporel et discret, qui demande de s'arrêter et d'observer longtemps une zone du site qu'on ignore d'habitude.
- **Question du Carnet :** « Qu'observe-t-on parfois en bas de page si l'on regarde l'horloge assez longtemps ? »
  - Réponse attendue : **Elle revient brièvement en arrière**
  - Autres choix proposés : « Elle s'arrête complètement », « Elle change de fuseau horaire »
