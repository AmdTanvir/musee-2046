import { useCasino } from '../CasinoContext.jsx'

// A themed-avatar picker (casino bonus reference): pick which suit
// symbol/colour represents you next to the chip counter.
export default function AvatarPicker() {
  const { avatar, avatars, setAvatar } = useCasino()

  return (
    <fieldset className="avatar-picker">
      <legend className="sr-only">Choisir votre jeton</legend>
      {avatars.map((a) => (
        <button
          key={a.symbol}
          type="button"
          aria-pressed={avatar.symbol === a.symbol}
          aria-label={`Avatar ${a.label}`}
          style={{ color: a.color }}
          onClick={() => setAvatar(a)}
        >
          {a.symbol}
        </button>
      ))}
    </fieldset>
  )
}
