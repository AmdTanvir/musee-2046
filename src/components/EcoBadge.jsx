import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

// EROOM challenge: show, live, how little data each navigation step costs.
// Because this is a real single-page app (HashRouter — route changes are
// just React re-renders, never a new document request), every navigation
// after the first paint costs exactly 0 bytes of network transfer. We
// don't simulate that number — we measure it from the real Resource Timing
// API and show it dropping to zero as proof, not a promise.
function transferredBytes() {
  if (!('performance' in window)) return 0
  const nav = performance.getEntriesByType('navigation')[0]
  const navBytes = nav ? nav.transferSize || 0 : 0
  const resBytes = performance
    .getEntriesByType('resource')
    .reduce((sum, r) => sum + (r.transferSize || 0), 0)
  return navBytes + resBytes
}

export default function EcoBadge() {
  const location = useLocation()
  const [totalKB, setTotalKB] = useState(0)
  const [lastStepKB, setLastStepKB] = useState(0)
  const [visits, setVisits] = useState(0)

  useEffect(() => {
    const before = transferredBytes()
    // Resource timing entries for a route's lazy chunk land asynchronously
    // just after the component mounts — sample shortly after, not instantly.
    const id = setTimeout(() => {
      const after = transferredBytes()
      setLastStepKB(((after - before) / 1024).toFixed(1))
      setTotalKB((after / 1024).toFixed(1))
      setVisits((v) => v + 1)
    }, 150)
    return () => clearTimeout(id)
  }, [location.pathname])

  return (
    <aside className="eco-badge" aria-live="polite">
      <span aria-hidden="true">🌱</span>
      <span>
        {visits <= 1
          ? <>Chargement initial : <strong>{totalKB} Ko</strong></>
          : <>Cette navigation : <strong>{lastStepKB} Ko</strong> · total page : {totalKB} Ko</>}
      </span>
    </aside>
  )
}
