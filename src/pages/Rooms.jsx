import { Link } from 'react-router-dom'
import rooms from '../data/rooms.json'
import exhibits from '../data/exhibits.json'
import { useCasino } from '../casino/CasinoContext.jsx'
import { visibleExhibits } from '../casino/secretExhibits.js'
import { useReveal } from '../hooks/useReveal.js'
import { useFavourites } from '../favourites/FavouritesContext.jsx'
import ExhibitCard from '../components/ExhibitCard.jsx'

export default function Rooms() {
  const { konamiUnlocked } = useCasino()
  const favourites = useFavourites()
  const shown = visibleExhibits(exhibits, konamiUnlocked)
  const [gridRef, visible] = useReveal()

  const favouriteExhibits = favourites.favouriteIds
    .map((id) => shown.find((e) => e.id === id))
    .filter(Boolean)

  return (
    <section>
      <h1>Les salles du musée</h1>
      <ul className={`grid ${visible ? 'is-visible' : ''}`} role="list" ref={gridRef}>
        {rooms.map((room, i) => {
          const count = shown.filter((e) => e.room === room.id).length
          return (
            <li key={room.id} className="card room" style={{ '--i': i }}>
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

      <h2 className="section-heading">Mes favoris</h2>
      {favouriteExhibits.length === 0 ? (
        <p className="empty-state">
          Aucun favori pour le moment — cliquez sur ♥ sur une exposition pour la retrouver ici.
        </p>
      ) : (
        <div className="grid">
          {favouriteExhibits.map((e) => <ExhibitCard key={e.id} exhibit={e} />)}
        </div>
      )}
    </section>
  )
}
