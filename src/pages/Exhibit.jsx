import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import exhibits from '../data/exhibits.json'
import rooms from '../data/rooms.json'
import { useMemory } from '../memory.jsx'
import DigitalTwin from '../components/DigitalTwin.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { useFavourites } from '../favourites/FavouritesContext.jsx'
import { useToast } from '../toast/ToastContext.jsx'
import { AUDIO_MISMATCH } from '../glitch/anomalies.js'

const DWELL_REWARD_MS = 15000

export default function Exhibit() {
  const { exhibitId } = useParams()
  const { restore } = useMemory()
  const casino = useCasino()
  const favourites = useFavourites()
  const toast = useToast()
  const exhibit = exhibits.find((e) => e.id === exhibitId)
  const [liked, setLiked] = useState(false)

  // Opening an exhibit "remembers" it (free, unchanged), earns a chip the
  // first time (CasinoContext caps that itself), and is itself one of
  // the bandit's "real interest" signals for this room.
  useEffect(() => {
    if (!exhibit) return
    restore(exhibit.id)
    favourites.recordView(exhibit.id)
    if (casino.registerExhibitOpened(exhibit.id)) {
      toast.success('🪙 +1 jeton de mémoire — première visite')
    }
    casino.recordRoomInterest(exhibit.room, 1)
    setLiked(false)

    // A second, stronger signal: still here 15s later means genuine
    // interest, not a quick skip.
    const dwellTimer = setTimeout(() => {
      casino.recordRoomInterest(exhibit.room, 1)
    }, DWELL_REWARD_MS)
    return () => clearTimeout(dwellTimer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exhibitId])

  if (!exhibit) return <p>Œuvre introuvable. <Link to="/salles">Retour aux salles</Link></p>

  const room = rooms.find((r) => r.id === exhibit.room)

  // Text-to-speech for the audio-guide (built into the browser, no library needed).
  const speak = () => {
    window.speechSynthesis.cancel()
    // Bug dans la matrice: for one exhibit, the spoken year deliberately
    // differs from the one printed on screen (src/glitch/anomalies.js
    // is the single source of truth for which exhibit and which year).
    const spokenYear = exhibit.id === AUDIO_MISMATCH.exhibitId ? AUDIO_MISMATCH.spokenYear : exhibit.year
    const u = new SpeechSynthesisUtterance(`${exhibit.title}. ${spokenYear}. ${exhibit.story}`)
    u.lang = 'fr-FR'
    window.speechSynthesis.speak(u)
    if (casino.registerAudioGuideListened(exhibit.id)) {
      toast.success('🪙 +1 jeton de mémoire — audioguide')
    }
    casino.recordRoomInterest(exhibit.room, 1)
  }

  const like = () => {
    if (casino.likeExhibit(exhibit.id, exhibit.room)) {
      setLiked(true)
      toast.success('🪙 +1 jeton de mémoire — merci !')
    }
  }

  const toggleFavourite = () => {
    const nowFavourite = favourites.toggleFavourite(exhibit.id)
    toast.info(nowFavourite ? `♥ Ajouté aux favoris` : `Retiré des favoris`)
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
      <div className="exhibit-actions">
        {'speechSynthesis' in window && (
          <button className="btn secondary" onClick={speak}>🔊 Écouter l'audioguide</button>
        )}
        <button className="btn secondary" onClick={like} disabled={liked} aria-pressed={liked}>
          {liked ? '❤️ Aimé' : '🤍 J\'ai aimé'}
        </button>
        <button
          className="btn secondary"
          onClick={toggleFavourite}
          aria-pressed={favourites.isFavourite(exhibit.id)}
        >
          {favourites.isFavourite(exhibit.id) ? '♥ Dans mes favoris' : '🤍 Ajouter aux favoris'}
        </button>
      </div>
    </article>
  )
}
