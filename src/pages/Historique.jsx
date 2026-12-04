import { Link } from 'react-router-dom'
import rooms from '../data/rooms.json'
import { useHistory } from '../casino/HistoryContext.jsx'
import { summarize } from '../casino/historyStats.js'

const ROOM_BY_ID = Object.fromEntries(rooms.map((r) => [r.id, r]))

function describeEvent(event) {
  const room = ROOM_BY_ID[event.roomId]
  const roomLabel = room ? `${room.icon} ${room.name}` : 'une salle'
  if (event.type === 'spin') return `🎡 La roue vous a envoyé vers ${roomLabel}.`
  const outcome = event.result === 'win' ? 'Vous avez gagné' : 'Le croupier a gagné'
  return `🃏 Manche « Vrai ou Futur ? » (${roomLabel}) — ${outcome}.`
}

export default function Historique() {
  const history = useHistory()
  const stats = summarize(history?.events ?? [], rooms)
  const hasHistory = (history?.events.length ?? 0) > 0

  return (
    <section className="historique-page">
      <p className="eyebrow">Le Casino du Temps</p>
      <h1>Historique</h1>
      <p className="lead">
        Ce que vous avez vraiment fait ici — chaque tour de roue, chaque manche contre le
        croupier, gardé uniquement sur votre appareil.
      </p>

      {!hasHistory ? (
        <p className="empty-state">
          Rien encore. <Link to="/roulette">Tournez la roue</Link> ou{' '}
          <Link to="/croupier">affrontez le croupier</Link> pour commencer votre histoire.
        </p>
      ) : (
        <>
          <div className="historique-stats">
            <div className="historique-stat card">
              <span className="historique-stat-value">{stats.totalSpins}</span>
              <span className="muted">tour{stats.totalSpins !== 1 ? 's' : ''} de roue</span>
            </div>
            <div className="historique-stat card">
              <span className="historique-stat-value">{stats.totalRounds}</span>
              <span className="muted">manche{stats.totalRounds !== 1 ? 's' : ''} jouée{stats.totalRounds !== 1 ? 's' : ''}</span>
            </div>
            {stats.winRate !== null && (
              <div className="historique-stat card">
                <span className="historique-stat-value">{stats.winRate}%</span>
                <span className="muted">de victoires ({stats.wins}-{stats.losses})</span>
              </div>
            )}
            {stats.favoriteRoom && (
              <div className="historique-stat card">
                <span className="historique-stat-value" aria-hidden="true">{stats.favoriteRoom.icon}</span>
                <span className="muted">salle favorite : {stats.favoriteRoom.name}</span>
              </div>
            )}
          </div>

          <h2 className="section-heading">Journal</h2>
          <ul className="memographe-journal">
            {history.events.map((event) => (
              <li key={event.id}>
                <span className="journal-time">
                  {new Date(event.time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span>{describeEvent(event)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
