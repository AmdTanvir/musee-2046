import { useState } from 'react'
import exhibits from '../data/exhibits.json'
import rooms from '../data/rooms.json'

// Room with the most exhibits, computed live from the real data so the
// puzzle answer always matches reality even if content changes later.
function roomWithMostExhibits() {
  const counts = {}
  for (const e of exhibits) counts[e.room] = (counts[e.room] || 0) + 1
  const topId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
  return rooms.find((r) => r.id === topId)?.name ?? ''
}

function normalize(s) {
  return s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

const PUZZLES = [
  {
    id: 'jwst',
    prompt: "Un souvenir s'est corrompu : en quelle année le télescope spatial James Webb a-t-il réellement été lancé ?",
    hint: "Indice : comparez la carte et le récit de cette exposition dans la salle Espace.",
    check: (answer) => normalize(answer) === '2021',
  },
  {
    id: 'frise',
    prompt: 'Combien d\'années couvre la frise du musée, de 2006 à 2046 ?',
    hint: 'Indice : regardez les deux bornes du curseur sur la page Frise.',
    check: (answer) => normalize(answer) === '40',
  },
  {
    id: 'salle',
    prompt: "Quelle salle du musée protège le plus de souvenirs (le plus grand nombre d'expositions) ?",
    hint: 'Indice : comparez le nombre d\'œuvres affiché sur la page Salles.',
    check: (answer) => normalize(answer) === normalize(roomWithMostExhibits()),
  },
]

function Puzzle({ puzzle, index, solved, onSolve }) {
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (puzzle.check(value)) {
      setWrong(false)
      onSolve(puzzle.id)
    } else {
      setWrong(true)
    }
  }

  return (
    <div className={`puzzle ${solved ? 'solved' : ''}`}>
      <h2>Énigme {index + 1} {solved && <span aria-hidden="true">🔓</span>}</h2>
      <p>{puzzle.prompt}</p>
      <p className="muted">{puzzle.hint}</p>
      {!solved && (
        <form onSubmit={submit}>
          <label htmlFor={`puzzle-${puzzle.id}`} className="sr-only">Votre réponse</label>
          <input
            id={`puzzle-${puzzle.id}`}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="btn" type="submit">Valider</button>
        </form>
      )}
      <p className="puzzle-feedback" aria-live="polite">
        {solved ? 'Souvenir protégé.' : wrong ? 'Ce n\'est pas (encore) la bonne réponse.' : ''}
      </p>
    </div>
  )
}

export default function Escape() {
  const [solvedIds, setSolvedIds] = useState(() => new Set())

  const onSolve = (id) => setSolvedIds((prev) => new Set(prev).add(id))
  const allSolved = solvedIds.size === PUZZLES.length

  return (
    <section className="escape-room">
      <p className="eyebrow">🔒 Salle sécurisée</p>
      <h1>Protégez les souvenirs de la corruption</h1>
      <p className="lead">
        Un bug s'est infiltré dans la mémoire du musée. Résolvez les trois énigmes,
        dans l'ordre, pour sécuriser la salle avant que tout ne s'efface.
      </p>

      {PUZZLES.map((puzzle, i) => {
        const unlocked = i === 0 || solvedIds.has(PUZZLES[i - 1].id)
        if (!unlocked) return null
        return (
          <Puzzle
            key={puzzle.id}
            puzzle={puzzle}
            index={i}
            solved={solvedIds.has(puzzle.id)}
            onSolve={onSolve}
          />
        )
      })}

      {allSolved && (
        <p className="puzzle-feedback" role="status">
          ✅ Salle sécurisée ! Les souvenirs de l'Humanité sont protégés — merci d'avoir veillé sur eux.
        </p>
      )}
    </section>
  )
}
