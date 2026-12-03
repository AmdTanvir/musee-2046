// A small, friendly SVG croupier — no image file, pure vector, themeable
// via currentColor. Purely decorative (always paired with real text
// elsewhere), so it's aria-hidden; reused both on the casino pages and
// as the museum guide's icon (see App.jsx), tying the two together.
export default function CroupierMascot({ size = 56, mood = 'neutral' }) {
  const mouthPath = {
    neutral: 'M 20 34 Q 28 38 36 34',
    happy: 'M 18 32 Q 28 42 38 32',
    sly: 'M 20 35 Q 28 32 36 36',
  }[mood] ?? 'M 20 34 Q 28 38 36 34'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="28" cy="28" r="26" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
      {/* visor */}
      <path d="M 10 22 Q 28 8 46 22" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      {/* face */}
      <circle cx="20" cy="26" r="3" fill="var(--text)" />
      <circle cx="36" cy="26" r="3" fill="var(--text)" />
      <path d={mouthPath} fill="none" stroke="var(--text)" strokeWidth="2.5" strokeLinecap="round" />
      {/* bow tie */}
      <path d="M 20 44 L 28 40 L 36 44 L 28 48 Z" fill="var(--future)" />
    </svg>
  )
}
