#!/usr/bin/env node
// Generates docs/ANOMALIES.md directly from src/glitch/anomalies.js —
// the single source of truth — so the jury-facing explanatory document
// can never drift from what the code actually does. Run via:
//   npm run report:glitch
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { ANOMALIES } from '../src/glitch/anomalies.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.join(__dirname, '..', 'docs', 'ANOMALIES.md')

const KIND_LABEL = {
  info: 'Information affichée',
  narrative: 'Narratif',
  visual: 'Visuel',
  behavioural: 'Comportemental',
  audio: 'Audio',
}

function renderAnomaly(a, index) {
  return `### ${index + 1}. \`${a.id}\` — ${KIND_LABEL[a.kind] ?? a.kind}

- **Où :** ${a.location}
- **Ce que c'est :** ${a.description}
- **Intention :** ${a.intention}
- **Question du Carnet :** « ${a.quiz.question} »
  - Réponse attendue : **${a.quiz.answer}**
  - Autres choix proposés : ${a.quiz.options.filter((o) => o !== a.quiz.answer).map((o) => `« ${o} »`).join(', ')}
`
}

const header = `# Document explicatif — Défi « Un bug dans la matrice »

> Généré automatiquement depuis \`src/glitch/anomalies.js\` par
> \`npm run report:glitch\` — ne pas éditer ce fichier à la main, il
> serait écrasé. Modifiez le registre, puis régénérez.
>
> **À consulter après l'évaluation uniquement.** Ce document liste les
> réponses ; le site ne le mentionne nulle part.

Nombre d'anomalies volontaires : **${ANOMALIES.length}**.

Chacune est intégrée à la fiction du musée (un narrateur dont la mémoire
flanche) plutôt que plaquée dessus : le Guide du musée lui-même glisse
parfois un « J'ai un doute… », et un Carnet de l'enquêteur caché
(\`/#/carnet\`, atteint après 3 expositions ouvertes ou par URL directe)
propose des indices à deux paliers puis un petit quiz à 3 choix pour
confirmer chaque observation.

| # | id | Genre | Où |
|---|----|-------|-----|
${ANOMALIES.map((a, i) => `| ${i + 1} | \`${a.id}\` | ${KIND_LABEL[a.kind] ?? a.kind} | ${a.location} |`).join('\n')}

---

`

const body = ANOMALIES.map(renderAnomaly).join('\n---\n\n')

writeFileSync(outPath, header + body)
console.log(`docs/ANOMALIES.md regenerated from ${ANOMALIES.length} anomalies.`)
