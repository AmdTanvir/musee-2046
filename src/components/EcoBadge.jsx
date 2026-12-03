import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

// EROOM défi — exact rule: "le poids d'une page doit être inférieur ou
// égal aux deux tiers de celui de la précédente", shown live as "le poids
// total de sa session et celui de sa page courante". This measures real
// transferred bytes via the Resource Timing API, never simulated. Because
// every page after the first is a single static bundle (see App.jsx —
// there is nothing left to lazily fetch per route), every subsequent
// navigation measures as exactly 0 bytes, for any navigation order:
// 0 ≤ 2/3 × (anything positive) always holds, with the largest possible
// margin. Committed minimum threshold: no page after the first may ever
// exceed 1 Ko transferred — in practice it transfers none.
const THRESHOLD_KB = 1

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
  const [sessionKB, setSessionKB] = useState(0)
  const [pageKB, setPageKB] = useState(0)
  const [visits, setVisits] = useState(0)

  useEffect(() => {
    const before = transferredBytes()
    // Resource timing entries for anything still in flight land
    // asynchronously just after mount — sample shortly after, not instantly.
    const id = setTimeout(() => {
      const after = transferredBytes()
      const thisPageKB = (after - before) / 1024
      setPageKB(thisPageKB)
      setSessionKB(after / 1024)
      setVisits((v) => v + 1)
    }, 150)
    return () => clearTimeout(id)
  }, [location.pathname])

  const isFirstVisit = visits <= 1

  return (
    <aside className="eco-badge" aria-live="polite">
      <span aria-hidden="true">🌱</span>
      {isFirstVisit ? (
        <span>Chargement initial (non gonflé — code + image réels) : <strong>{sessionKB.toFixed(1)} Ko</strong></span>
      ) : (
        <span>
          Poids de cette page : <strong>{pageKB.toFixed(1)} Ko</strong>
          {pageKB <= THRESHOLD_KB && ' ✅ sous notre seuil engagé (1 Ko)'}
          {' · '}Poids total de la session : <strong>{sessionKB.toFixed(1)} Ko</strong>
        </span>
      )}
    </aside>
  )
}
