import { Link, useParams } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import ExhibitCard from '../components/ExhibitCard.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { visibleExhibits } from '../casino/secretExhibits.js'
import { useReveal } from '../hooks/useReveal.js'
import NotFound from './NotFound.jsx'

export default function Room() {
  const { roomId } = useParams()
  const { konamiUnlocked } = useCasino()
  const room = rooms.find((r) => r.id === roomId)
  const [gridRef, visible] = useReveal()

  // "Salle 7" is the Guide du musée's deliberately broken link (see
  // src/glitch/anomalies.js, id: salle-sept) — it gets the themed
  // special-case 404, not the plain "Salle introuvable" fallback below.
  if (roomId === 'salle-7') return <NotFound />
  if (!room) return <p>Salle introuvable. <Link to="/salles">Retour aux salles</Link></p>

  const items = visibleExhibits(exhibits, konamiUnlocked)
    .filter((e) => e.room === room.id)
    .sort((a, b) => a.year - b.year)

  return (
    <section>
      <p><Link to="/salles">← Toutes les salles</Link></p>
      <h1><span aria-hidden="true">{room.icon} </span>{room.name}</h1>
      <p className="lead">{room.intro}</p>
      <div className={`grid ${visible ? 'is-visible' : ''}`} ref={gridRef}>
        {items.map((e, i) => <ExhibitCard key={e.id} exhibit={e} style={{ '--i': i }} />)}
      </div>
    </section>
  )
}
