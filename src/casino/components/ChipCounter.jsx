import { useCasino } from '../CasinoContext.jsx'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber.js'

// Always-visible in the header. aria-live="polite" so screen-reader
// users hear the count change (earning/spending a chip) without having
// to go looking for it. The displayed number tweens towards the real
// value (useAnimatedNumber) — the aria-live text itself updates
// immediately, so screen readers announce the real outcome at once
// rather than reading out every intermediate frame.
export default function ChipCounter() {
  const { chips, avatar } = useCasino()
  const displayed = useAnimatedNumber(chips)

  return (
    <p className="chip-counter" aria-live="polite">
      <span className="chip-avatar" aria-hidden="true" style={{ color: avatar.color }}>
        {avatar.symbol}
      </span>
      <span aria-hidden="true" className="chip-count-animated">{displayed}</span>
      <span className="sr-only">{chips}</span>
      <span>
        {' '}jeton{chips !== 1 ? 's' : ''} de mémoire
      </span>
    </p>
  )
}
