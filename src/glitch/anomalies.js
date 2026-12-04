/**
 * Single source of truth for "Un bug dans la matrice" — every anomaly
 * seeded in the site, in one place. Both the Carnet de l'enquêteur UI
 * and scripts/glitch-report.mjs (which generates docs/ANOMALIES.md)
 * read from this file, so the jury-facing document can never drift
 * from what the code actually does.
 *
 * Fields:
 * - id: stable slug, used as a React key and localStorage progress key.
 * - kind: one of 'info' | 'narrative' | 'visual' | 'behavioural' | 'audio'.
 * - location: where on the site a visitor would find it (French).
 * - description: what the anomaly actually is (for the explanatory doc).
 * - intention: why it's there / what it's meant to make a visitor do.
 * - affectedIds: real exhibit ids this anomaly touches, if any — tested
 *   against src/data/exhibits.json so this file can never reference an
 *   id that doesn't exist.
 * - hints: two escalating clue tiers for the Carnet, in French, never
 *   the literal answer. Tier 1 is free; tier 2 costs 1 jeton.
 * - quiz: a 3-choice question whose `answer` is verified (by test) to
 *   be exactly one of `options`.
 */

export const KINDS = ['info', 'narrative', 'visual', 'behavioural', 'audio']

export const ANOMALIES = [
  {
    id: 'jwst-year',
    kind: 'info',
    location: "La carte et la fiche de l'exposition « Le télescope spatial James Webb »",
    description:
      "La carte affiche l'année 2022, mais le récit de la même exposition dit « lancé fin 2021 » — une contradiction entre deux informations affichées côte à côte.",
    intention:
      "Teste si la visiteuse ou le visiteur recoupe une donnée affichée deux fois sur la même page, plutôt que de ne lire que l'un des deux champs.",
    affectedIds: ['jwst-2021'],
    hints: [
      "Un souvenir du musée se contredit lui-même, entre son étiquette et son histoire.",
      "Regardez le télescope spatial du salon Espace : la carte et le texte ne racontent pas la même année.",
    ],
    quiz: {
      question: "D'après le récit lui-même, quand le télescope James Webb a-t-il vraiment été lancé ?",
      options: ['Fin 2021', 'Fin 2022', 'Début 2023'],
      answer: 'Fin 2021',
    },
  },
  {
    id: 'semaine-chronology',
    kind: 'narrative',
    location: "Le récit de l'exposition « La semaine de quatre jours généralisée » (2032)",
    description:
      "Son récit (2032) présente « la semaine des communs » comme une pratique déjà bien ancrée — or cette autre exposition, « La semaine des communs », est elle-même datée de 2041, soit neuf ans plus tard.",
    intention:
      "Une impossibilité chronologique discrète : il faut connaître (ou aller vérifier) la date d'une deuxième exposition pour la repérer — pousse à naviguer entre les salles plutôt qu'à lire un seul souvenir isolément.",
    affectedIds: ['semaine-4-jours-2032', 'semaine-2041'],
    hints: [
      'Un souvenir du futur parle du futur... comme si une partie en était déjà du passé.',
      'La semaine de quatre jours (2032) et la semaine des communs (2041) ne devraient pas se citer dans cet ordre.',
    ],
    quiz: {
      question: 'Quelle exposition raconte un futur qui dépend de quelque chose arrivé plus tard que lui ?',
      options: [
        'La semaine de quatre jours généralisée (2032)',
        "La bio-impression d'organes de routine (2033)",
        'La première centrale à fusion connectée (2035)',
      ],
      answer: 'La semaine de quatre jours généralisée (2032)',
    },
  },
  {
    id: 'room-count',
    kind: 'info',
    location: 'Le mot de bienvenue du Guide du musée (bouton flottant, en bas à droite)',
    description:
      "Le Guide du musée évoque « nos 7 salles » dans son message d'accueil, alors que le musée en compte réellement 6 partout ailleurs sur le site (Salles, Frise, navigation).",
    intention:
      "Un chiffre qui se contredit d'une page à l'autre — justifié dans la fiction par la mémoire défaillante du guide lui-même, et sert d'indice vers l'anomalie « Salle 7 ».",
    affectedIds: [],
    hints: [
      'Quelqu\'un, quelque part sur le site, ne compte pas les salles comme tout le monde.',
      'Le Guide du musée, dans son message de bienvenue, parle d\'une salle que vous ne trouverez jamais dans la liste des Salles.',
    ],
    quiz: {
      question: 'Combien de salles compte vraiment le musée ?',
      options: ['6', '7', '8'],
      answer: '6',
    },
  },
  {
    id: 'salle-sept',
    kind: 'behavioural',
    location: 'Un lien proposé par le Guide du musée vers « Salle 7 »',
    description:
      "Le Guide du musée propose un lien vers une « Salle 7 » qui n'existe dans aucune donnée du site ; le suivre affiche une variante spéciale de la page « Rien ne va plus » (404), avec un indice qui renvoie vers Le Code Secret (l'exposition débloquée par le code Konami).",
    intention:
      "Un comportement de navigation délibérément cassé, mais qui ne mène jamais dans une impasse : il referme la boucle avec un autre easter egg du site plutôt que d'être un cul-de-sac.",
    affectedIds: ['konami-2046'],
    hints: [
      'Une salle qui n\'existe pas vous attend peut-être derrière un lien trop tentant.',
      'Suivez le lien « Salle 7 » du Guide du musée : la page qui s\'affiche contient elle-même un indice.',
    ],
    quiz: {
      question: 'Que se passe-t-il vraiment si on essaie de rejoindre la « Salle 7 » ?',
      options: [
        'Une salle secrète inédite s\'ouvre',
        'Une page « Rien ne va plus » spéciale apparaît, avec un indice',
        'Le site redirige vers la page Mentions légales',
      ],
      answer: 'Une page « Rien ne va plus » spéciale apparaît, avec un indice',
    },
  },
  {
    id: 'arnm-future-tense',
    kind: 'narrative',
    location: "Le récit de l'exposition « Les vaccins à ARN messager » (2020, réalité)",
    description:
      "Bien que classée « Réalité », la dernière phrase de son récit est narrée au futur, comme le serait un « souvenir du futur » — une voix narrative qui ne devrait pas se tromper d'époque.",
    intention:
      "Fait toucher du doigt, dans le texte même, le flou que la fiction installe entre passé et futur — une incohérence de ton, pas de date.",
    affectedIds: ['arnm-2020'],
    hints: [
      'Un souvenir bien réel est raconté comme si le futur n\'était pas encore arrivé.',
      'Relisez la toute dernière phrase du récit des vaccins à ARN messager (2020) : à quel temps est-elle conjuguée ?',
    ],
    quiz: {
      question: 'Quelle exposition « réelle » glisse une phrase conjuguée au futur, comme un souvenir qui n\'est pas encore arrivé ?',
      options: [
        'Les vaccins à ARN messager (2020)',
        "L'Accord de Paris (2015)",
        'Le smartphone tactile (2007)',
      ],
      answer: 'Les vaccins à ARN messager (2020)',
    },
  },
  {
    id: 'smartphone-blur',
    kind: 'visual',
    location: "La carte de l'exposition « Le smartphone tactile » (2007, réalité)",
    description:
      'Bien que réelle (et donc censée ne jamais s\'effacer), sa carte apparaît légèrement floutée, comme un "souvenir du futur" en train de disparaître — un effet purement visuel, sans toucher au mécanisme réel des souvenirs qui s\'effacent.',
    intention:
      'Un souvenir réel qui a l\'air de s\'effacer alors qu\'il ne le devrait pas, pour suggérer que même le passé n\'est plus tout à fait sûr dans la mémoire du narrateur.',
    affectedIds: ['smartphone-2007'],
    hints: [
      'Un souvenir bien réel a pourtant l\'air de s\'effacer, comme s\'il appartenait au futur.',
      'Regardez la carte du smartphone tactile (2007) dans la salle Communication & Savoir : elle est étrangement floue.',
    ],
    quiz: {
      question: 'Quel souvenir, pourtant bien réel, apparaît flou comme s\'il s\'effaçait ?',
      options: ['Le smartphone tactile (2007)', "L'édition génétique CRISPR (2012)", 'AlphaGo bat le champion du monde (2016)'],
      answer: 'Le smartphone tactile (2007)',
    },
  },
  {
    id: 'fusion-audio',
    kind: 'audio',
    location: "L'audioguide de l'exposition « Le premier gain net en fusion » (2022)",
    description:
      "L'audioguide (synthèse vocale) prononce « 2023 » alors que la carte et le texte affichent bien 2022 — une incohérence qui ne s'entend qu'en écoutant, pas en lisant.",
    intention:
      'Étend l\'enquête au canal audio, pour qu\'elle ne se joue pas uniquement avec les yeux.',
    affectedIds: ['fusion-2022'],
    hints: [
      'Une oreille attentive entendrait une année différente de celle affichée à l\'écran.',
      'Écoutez l\'audioguide du premier gain net en fusion (2022) : quelle année prononce-t-il ?',
    ],
    quiz: {
      question: "Pour quelle exposition l'audioguide prononce-t-il une année différente de celle affichée ?",
      options: [
        'Le premier gain net en fusion (2022)',
        "La première photo d'un trou noir (2019)",
        'Les vaccins à ARN messager (2020)',
      ],
      answer: 'Le premier gain net en fusion (2022)',
    },
  },
  {
    id: 'footer-clock',
    kind: 'visual',
    location: 'L\'horloge discrète en bas de chaque page (pied de page)',
    description:
      "L'horloge du pied de page avance normalement la plupart du temps, mais revient brièvement en arrière pendant quelques secondes à intervalles réguliers — un petit accroc dans le temps, à l'image du musée lui-même.",
    intention:
      'Un glitch purement temporel et discret, qui demande de s\'arrêter et d\'observer longtemps une zone du site qu\'on ignore d\'habitude.',
    affectedIds: [],
    hints: [
      'Le temps, dans ce musée, ne coule pas toujours dans le bon sens — même en bas de page.',
      'Observez l\'horloge du pied de page pendant au moins une minute sans détourner le regard.',
    ],
    quiz: {
      question: "Qu'observe-t-on parfois en bas de page si l'on regarde l'horloge assez longtemps ?",
      options: ['Elle s\'arrête complètement', 'Elle revient brièvement en arrière', 'Elle change de fuseau horaire'],
      answer: 'Elle revient brièvement en arrière',
    },
  },
]

export function getAnomaly(id) {
  return ANOMALIES.find((a) => a.id === id)
}

// Derived constants the site's actual components read, so the exhibit
// id a given anomaly touches is only ever written once, in the
// registry above — never duplicated in the component that applies it.
export const BLURRED_EXHIBIT_ID = getAnomaly('smartphone-blur').affectedIds[0]
export const AUDIO_MISMATCH = { exhibitId: getAnomaly('fusion-audio').affectedIds[0], spokenYear: 2023 }
export const SALLE_SEPT_SECRET_EXHIBIT_ID = getAnomaly('salle-sept').affectedIds[0]
