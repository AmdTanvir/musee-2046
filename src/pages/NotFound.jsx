import TimeRoulette from '../components/TimeRoulette.jsx'

// Casino bonus reference: a themed 404. Reuses the existing TimeRoulette
// component (already "a mini wheel that sends you to a random exhibit")
// rather than writing a second version of the same thing.
export default function NotFound() {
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
