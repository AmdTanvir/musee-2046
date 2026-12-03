// A themed, dependency-free loading animation — "restoring a fading
// memory" — built so it's extractable as a standalone package: no props
// tie it to this app's data, it only needs the two CSS custom properties
// below (--accent, --future) to re-theme, and it respects
// prefers-reduced-motion on its own via index.css rather than requiring
// the host app to handle that.
export default function MemoryLoader({ label = 'Restauration du souvenir…' }) {
  return (
    <div className="memory-loader" role="status" aria-live="polite">
      <div className="memory-loader-rings" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p>{label}</p>
    </div>
  )
}
