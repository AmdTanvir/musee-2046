import { Link } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import { useCasino } from '../casino/CasinoContext.jsx'
import { visibleExhibits } from '../casino/secretExhibits.js'

export default function Rooms() {
  const { konamiUnlocked } = useCasino()
  const shown = visibleExhibits(exhibits, konamiUnlocked)

  return (
    <section>
      <h1>Les salles du musée</h1>
      <ul className="grid" role="list">
        {rooms.map((room) => {
          const count = shown.filter((e) => e.room === room.id).length
          return (
            <li key={room.id} className="card room">
              <span className="card-icon" aria-hidden="true">{room.icon}</span>
              <h2>
                <Link to={`/salle/${room.id}`}>{room.name}</Link>
              </h2>
              <p>{room.intro}</p>
              <p className="muted">{count} œuvre{count > 1 ? 's' : ''}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
