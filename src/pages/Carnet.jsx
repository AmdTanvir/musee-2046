import { useState } from 'react'
import { ANOMALIES } from '../glitch/anomalies.js'
import { useCarnet } from '../glitch/useCarnet.js'
import { useCasino } from '../casino/CasinoContext.jsx'
import { useToast } from '../toast/ToastContext.jsx'

const WRONG_ANSWER_LINES = [
  "Pas tout à fait… mais vous chauffez peut-être.",
  "Hmm, non. Regardez encore une fois, plus attentivement.",
  "Ce n'est pas celle-ci — mais l'enquête continue.",
]

function AnomalyCard({ anomaly, carnet, chips, toast }) {
  const [selected, setSelected] = useState(null)
  const [feedback, setFeedback] = useState(null) // 'correct' | 'wrong' | null
  const found = carnet.isFound(anomaly.id)
  const hintUnlocked = carnet.isHintUnlocked(anomaly.id)

  const submit = (e) => {
    e.preventDefault()
    if (!selected || found) return
    const correct = carnet.answer(anomaly.id, selected, anomaly.quiz.answer)
    setFeedback(correct ? 'correct' : 'wrong')
    if (correct) toast.success('🪙 +2 jetons de mémoire — observation confirmée !')
  }

  const buyHint = () => {
    if (carnet.unlockSecondHint(anomaly.id)) {
      toast.info('🪙 1 jeton dépensé — indice supplémentaire débloqué')
    }
  }

  return (
    <li className={`anomaly-card card ${found ? 'anomaly-found' : ''}`}>
      <p className="eyebrow">{anomaly.kind}</p>
      <p className="anomaly-hint">🔍 {anomaly.hints[0]}</p>
      {hintUnlocked && <p className="anomaly-hint anomaly-hint-tier2">🔍 {anomaly.hints[1]}</p>}

      {found ? (
        <p className="anomaly-solved">✅ Résolu — {anomaly.location}</p>
      ) : (
        <form onSubmit={submit} className="anomaly-quiz">
          <p>{anomaly.quiz.question}</p>
          <fieldset>
            <legend className="sr-only">{anomaly.quiz.question}</legend>
            {anomaly.quiz.options.map((option) => (
              <label key={option} className="anomaly-option">
                <input
                  type="radio"
                  name={`quiz-${anomaly.id}`}
                  value={option}
                  checked={selected === option}
                  onChange={() => { setSelected(option); setFeedback(null) }}
                />
                {option}
              </label>
            ))}
          </fieldset>
          <div className="anomaly-actions">
            <button type="submit" className="btn" disabled={!selected}>Valider</button>
            {!hintUnlocked && (
              <button type="button" className="btn secondary" onClick={buyHint} disabled={chips < 1}>
                🪙 Miser 1 jeton pour un indice
              </button>
            )}
          </div>
          {feedback === 'wrong' && (
            <p role="status" className="anomaly-feedback">
              {WRONG_ANSWER_LINES[Math.floor(Math.random() * WRONG_ANSWER_LINES.length)]}
            </p>
          )}
        </form>
      )}
    </li>
  )
}

export default function Carnet() {
  const casino = useCasino()
  const toast = useToast()
  const carnet = useCarnet(casino)
  const complete = carnet.foundCount === ANOMALIES.length

  return (
    <section className="carnet-page">
      <p className="eyebrow">Enquête — accès direct uniquement</p>
      <h1>Carnet de l'enquêteur</h1>
      <p className="lead">
        Certains souvenirs de ce musée ne sont pas tout à fait fiables. Observez, recoupez, et
        répondez pour confirmer ce que vous avez repéré.
      </p>
      <p className="carnet-progress" aria-live="polite">
        Progression : {carnet.foundCount}/{ANOMALIES.length}
      </p>

      {complete && (
        <p className="carnet-complete" role="status">
          🎉 Huit souvenirs, huit failles — et peut-être, désormais, une mémoire un peu plus sûre
          que celle du musée lui-même. Merci d'avoir regardé de si près.
        </p>
      )}

      <ul className="anomaly-grid">
        {ANOMALIES.map((anomaly) => (
          <AnomalyCard key={anomaly.id} anomaly={anomaly} carnet={carnet} chips={casino?.chips ?? 0} toast={toast} />
        ))}
      </ul>
    </section>
  )
}
