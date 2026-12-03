import { Link } from 'react-router-dom'
import { useMemory } from '../memory.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'

export default function ExhibitCard({ exhibit }) {
  const { fadeOf } = useMemory()
  const casino = useCasino()
  const fade = fadeOf(exhibit)
  // fadeOf() already returns 0 for a restored exhibit (see memory.jsx),
  // so checking fade alone correctly stops showing this once restored.
  const isFading = exhibit.type === 'future' && fade > 0.5

  return (
    <article
      className={`card ${exhibit.type}`}
      style={{ '--fade': fade }}
    >
      <span className="card-icon" aria-hidden="true">{exhibit.icon}</span>
      <p className="card-year">
        {exhibit.year}
        {exhibit.type === 'future' && <span className="badge">Souvenir du futur</span>}
      </p>
      <h3>
        <Link to={`/oeuvre/${exhibit.id}`}>{exhibit.title}</Link>
      </h3>
      <p>{exhibit.summary}</p>
      {isFading && (
        <div className="restore-box">
          <p className="fading-note">Ce souvenir s'efface… ouvrez-le, ou restaurez-le ici.</p>
          {casino && (
            <button
              className="btn secondary"
              disabled={!casino.canRestore}
              onClick={() => casino.restoreMemory(exhibit.id)}
            >
              🪙 Miser 1 jeton pour restaurer
            </button>
          )}
        </div>
      )}
    </article>
  )
}
