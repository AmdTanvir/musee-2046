import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import exhibits from '../data/exhibits.json'
import rooms from '../data/rooms.json'
import { useMemory } from '../memory.jsx'
import DigitalTwin from '../components/DigitalTwin.jsx'

export default function Exhibit() {
  const { exhibitId } = useParams()
  const { restore } = useMemory()
  const exhibit = exhibits.find((e) => e.id === exhibitId)

  // Opening an exhibit "remembers" it, so it stops fading.
  useEffect(() => {
    if (exhibit) restore(exhibit.id)
  }, [exhibitId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!exhibit) return <p>Œuvre introuvable. <Link to="/salles">Retour aux salles</Link></p>

  const room = rooms.find((r) => r.id === exhibit.room)

  // Text-to-speech for the audio-guide (built into the browser, no library needed).
  const speak = () => {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(`${exhibit.title}. ${exhibit.year}. ${exhibit.story}`)
    u.lang = 'fr-FR'
    window.speechSynthesis.speak(u)
  }

  return (
    <article className="exhibit">
      <p><Link to={`/salle/${room.id}`}>← Salle {room.name}</Link></p>
      <p className="eyebrow">
        {exhibit.year} · {exhibit.type === 'future' ? 'Souvenir du futur' : 'Réalité'}
      </p>
      <h1><span aria-hidden="true">{exhibit.icon} </span>{exhibit.title}</h1>
      <p className="lead">{exhibit.summary}</p>
      <p>{exhibit.story}</p>
      {exhibit.interactive === 'digital-twin' && <DigitalTwin />}
      {'speechSynthesis' in window && (
        <button className="btn secondary" onClick={speak}>🔊 Écouter l'audioguide</button>
      )}
    </article>
  )
}
