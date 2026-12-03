import { Link } from 'react-router-dom'
import TimeRoulette from '../components/TimeRoulette.jsx'
import MemoryCore from '../components/MemoryCore.jsx'
import Galaxy3D from '../components/Galaxy3D.jsx'

export default function Home() {
  return (
    <section className="hero">
      <Galaxy3D />
      <p className="eyebrow">De retour de l'an 2046</p>
      <h1>Le Musée des Réussites de l'Humanité</h1>
      <MemoryCore />
      <p className="lead">
        Nous avons vu le futur. Entre 2006 et 2046, l'Humanité a inventé, découvert et
        construit des merveilles. Nos souvenirs commencent déjà à s'effacer :
        visitez le musée avant qu'il ne soit trop tard.
      </p>
      <div className="actions">
        <Link className="btn" to="/salles">Entrer dans le musée</Link>
        <Link className="btn secondary" to="/frise">Voir la frise 2006–2046</Link>
      </div>
      <TimeRoulette />
    </section>
  )
}
