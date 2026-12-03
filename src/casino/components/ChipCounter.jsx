import { useCasino } from '../CasinoContext.jsx'

// Always-visible in the header. aria-live="polite" so screen-reader
// users hear the count change (earning/spending a chip) without having
// to go looking for it.
export default function ChipCounter() {
  const { chips, avatar } = useCasino()

  return (
    <p className="chip-counter" aria-live="polite">
      <span className="chip-avatar" aria-hidden="true" style={{ color: avatar.color }}>
        {avatar.symbol}
      </span>
      <span>
        {chips} jeton{chips !== 1 ? 's' : ''} de mémoire
      </span>
    </p>
  )
}
