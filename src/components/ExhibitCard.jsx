import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMemory } from '../memory.jsx'
import { useCasino } from '../casino/CasinoContext.jsx'
import { useFavourites } from '../favourites/FavouritesContext.jsx'
import { useToast } from '../toast/ToastContext.jsx'
import { BLURRED_EXHIBIT_ID } from '../glitch/anomalies.js'

// "Un bug dans la matrice" — one real exhibit (never a future one) is
// shown permanently blurred, as if it were itself fading, even though
// the real fading mechanic (memory.jsx) never touches real exhibits.
// This is purely cosmetic: it reuses the same --fade CSS variable the
// real mechanic already uses, but memory.jsx itself is never modified.
const MYSTERY_BLUR_AMOUNT = 0.6

export default function ExhibitCard({ exhibit, style }) {
  const { fadeOf } = useMemory()
  const casino = useCasino()
  const favourites = useFavourites()
  const toast = useToast()
  const isMysteryBlurred = exhibit.id === BLURRED_EXHIBIT_ID
  const fade = isMysteryBlurred ? MYSTERY_BLUR_AMOUNT : fadeOf(exhibit)
  // fadeOf() already returns 0 for a restored exhibit (see memory.jsx),
  // so checking fade alone correctly stops showing this once restored.
  const isFading = exhibit.type === 'future' && fade > 0.5

  // 3D tilt: the card leans towards the mouse (max 8°). Mouse only, so
  // touch scrolling and keyboard users are unaffected; disabled in CSS
  // under prefers-reduced-motion.
  const [tilt, setTilt] = useState(null)
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: `${(-y * 16).toFixed(1)}deg`, ry: `${(x * 16).toFixed(1)}deg` })
  }

  return (
    <article
      className={`card ${exhibit.type}${tilt ? ' tilting' : ''}${isMysteryBlurred ? ' glitch-blur' : ''}`}
      style={{ ...style, '--fade': fade, '--rx': tilt?.rx, '--ry': tilt?.ry }}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setTilt(null)}
    >
      <button
        type="button"
        className="card-favourite"
        aria-pressed={favourites.isFavourite(exhibit.id)}
        aria-label={favourites.isFavourite(exhibit.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        onClick={() => {
          const nowFavourite = favourites.toggleFavourite(exhibit.id)
          toast.info(nowFavourite ? `♥ « ${exhibit.title} » ajouté aux favoris` : `« ${exhibit.title} » retiré des favoris`)
        }}
      >
        {favourites.isFavourite(exhibit.id) ? '♥' : '🤍'}
      </button>
      <span className="card-icon" aria-hidden="true">{exhibit.icon}</span>
      <p className="card-year">
        {exhibit.year}
        {exhibit.type === 'future' && <span className="badge">Souvenir du futur</span>}
      </p>
      <h3>
        <Link to={`/oeuvre/${exhibit.id}`}>{exhibit.title}</Link>
      </h3>
      <p>{exhibit.summary}</p>
      {isFading && (
        <div className="restore-box">
          <p className="fading-note">Ce souvenir s'efface… ouvrez-le, ou restaurez-le ici.</p>
          {casino && (
            <button
              className="btn secondary"
              disabled={!casino.canRestore}
              onClick={() => {
                if (casino.restoreMemory(exhibit.id)) {
                  toast.success(`🪙 1 jeton dépensé — « ${exhibit.title} » est restauré`)
                }
              }}
            >
              🪙 Miser 1 jeton pour restaurer
            </button>
          )}
        </div>
      )}
    </article>
  )
}
