// A brief celebration shown once, right after the Konami code is
// completed. role="status" + aria-live so it's announced; dismissible
// by any key/click so it never traps a keyboard user.
export default function JackpotOverlay({ onClose }) {
  return (
    <div className="jackpot-overlay" role="status" onClick={onClose}>
      <div className="jackpot-box">
        <p className="jackpot-title">🎰 JACKPOT 2046 🎰</p>
        <p>Vous avez trouvé le code secret. Une exposition cachée vient d'apparaître dans le musée.</p>
        <button className="btn" onClick={onClose} autoFocus>
          Continuer la visite
        </button>
      </div>
    </div>
  )
}
