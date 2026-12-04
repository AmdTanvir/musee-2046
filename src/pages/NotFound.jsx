import { useLocation, Link } from 'react-router-dom'
import TimeRoulette from '../components/TimeRoulette.jsx'

const SALLE_SEPT_PATH = '/salle/salle-7'

// Casino bonus reference: a themed 404. Reuses the existing TimeRoulette
// component (already "a mini wheel that sends you to a random exhibit")
// rather than writing a second version of the same thing.
//
// Bug dans la matrice: the Guide du musée links to a "Salle 7" that
// doesn't exist in any data. Landing here from that exact link shows a
// special variant with a clue, rather than the plain generic message —
// and sends a curious visitor towards the Konami secret exhibit instead
// of a dead end.
export default function NotFound() {
  const location = useLocation()
  const isSalleSept = location.pathname === SALLE_SEPT_PATH

  if (isSalleSept) {
    return (
      <section className="hero">
        <p className="eyebrow">Rien ne va plus</p>
        <h1>La Salle 7 n'a jamais existé</h1>
        <p className="lead">
          Le Guide du musée en parle pourtant… Peut-être que sa mémoire, elle aussi, s'est mise
          à inventer des salles. Il reste une chose vraie, cachée dans ce musée, pour qui sait
          encore taper une vieille suite de touches.
        </p>
        <p className="muted">
          Indice : ↑ ↑ ↓ ↓ ← → ← → B A — ou suivez directement{' '}
          <Link to="/oeuvre/konami-2046">ce souvenir du futur</Link>.
        </p>
      </section>
    )
  }

  return (
    <section className="hero">
      <p className="eyebrow">Rien ne va plus</p>
      <h1>Cette salle n'existe pas</h1>
      <p className="lead">
        Vous avez tiré une carte qui n'est dans aucun jeu. Laissez la petite roue
        ci-dessous vous envoyer vers un vrai souvenir du musée.
      </p>
      <TimeRoulette />
    </section>
  )
}
