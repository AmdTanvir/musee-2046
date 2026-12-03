import { Link, useParams } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import ExhibitCard from '../components/ExhibitCard.jsx'

export default function Room() {
  const { roomId } = useParams()
  const room = rooms.find((r) => r.id === roomId)

  if (!room) return <p>Salle introuvable. <Link to="/salles">Retour aux salles</Link></p>

  const items = exhibits
    .filter((e) => e.room === room.id)
    .sort((a, b) => a.year - b.year)

  return (
    <section>
      <p><Link to="/salles">← Toutes les salles</Link></p>
      <h1><span aria-hidden="true">{room.icon} </span>{room.name}</h1>
      <p className="lead">{room.intro}</p>
      <div className="grid">
        {items.map((e) => <ExhibitCard key={e.id} exhibit={e} />)}
      </div>
    </section>
  )
}
