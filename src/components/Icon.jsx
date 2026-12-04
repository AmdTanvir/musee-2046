// A small hand-drawn icon set (inline SVG, currentColor, one consistent
// stroke weight) replacing emoji in the site's navigational chrome —
// no external icon library, no image files, consistent with the
// project's eco-design commitment (zero external assets).
const PATHS = {
  // A roulette wheel: rim + spokes.
  roulette: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 3v6.6M12 14.4V21M3 12h6.6M14.4 12H21M5.6 5.6l4.7 4.7M13.7 13.7l4.7 4.7M18.4 5.6l-4.7 4.7M10.3 13.7l-4.7 4.7" />
    </>
  ),
  // Two overlapping playing cards.
  cards: (
    <>
      <rect x="3" y="7" width="12" height="16" rx="1.6" transform="rotate(-8 9 15)" />
      <rect x="8" y="4" width="12" height="16" rx="1.6" />
    </>
  ),
  // A rolled scroll.
  scroll: (
    <>
      <path d="M6 4h12v13a3 3 0 0 1-3 3H8" />
      <path d="M6 4a2.5 2.5 0 0 0 0 5h12" />
      <path d="M8 20a2.5 2.5 0 0 1-2.5-2.5V11" />
    </>
  ),
  // A microscope.
  lab: (
    <>
      <path d="M9 20h8" />
      <path d="M12 20v-4" />
      <path d="M8 16a4.5 4.5 0 1 1 7.5-3.3" />
      <path d="M10.2 11.2 15 6.4a1.5 1.5 0 0 1 2.1 2.1l-2.3 2.3" />
      <path d="M13.6 7.8l2.6-2.6" />
    </>
  ),
  // A single die.
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
}

export default function Icon({ name, size = 20, className = '' }) {
  const path = PATHS[name]
  if (!path) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`icon ${className}`}
      aria-hidden="true"
    >
      {path}
    </svg>
  )
}
