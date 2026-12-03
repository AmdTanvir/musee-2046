import { Link } from 'react-router-dom'
import { useMemory } from '../memory.jsx'

export default function ExhibitCard({ exhibit }) {
  const { fadeOf } = useMemory()
  const fade = fadeOf(exhibit)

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
      {fade > 0.5 && (
        <p className="fading-note">Ce souvenir s'efface… ouvrez-le pour le restaurer.</p>
      )}
    </article>
  )
}
