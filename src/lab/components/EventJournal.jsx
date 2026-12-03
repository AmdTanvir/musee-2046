// A simple on-page log of what the Mémographe's automatic reaction did
// and when — so the "it calls restore() automatically" behaviour is
// visible and auditable, not a silent side effect.
export default function EventJournal({ entries }) {
  if (entries.length === 0) {
    return <p className="muted">Aucun évènement pour l'instant.</p>
  }
  return (
    <ul className="memographe-journal">
      {entries.map((entry) => (
        <li key={entry.id}>
          <span className="journal-time">{entry.time}</span>
          <span>{entry.message}</span>
        </li>
      ))}
    </ul>
  )
}
