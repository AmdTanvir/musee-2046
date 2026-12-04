import { useEffect, useRef, useState } from 'react'
import exhibits from '../data/exhibits.json'
import { useMemory } from '../memory.jsx'
import { useMemographe } from '../lab/useMemographe.js'
import Gauge from '../lab/components/Gauge.jsx'
import Sparkline from '../lab/components/Sparkline.jsx'
import EventJournal from '../lab/components/EventJournal.jsx'

const LEVEL_LABEL = { normal: 'Normal', vigilance: 'Vigilance', alerte: 'Alerte' }
const LEVEL_ICON = { normal: '🟢', vigilance: '🟠', alerte: '🔴' }

let journalIdCounter = 0
function nowClock() {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

// This page has no import-time side effects (everything below only runs
// once the component mounts), so it stays safe to code-split later even
// though the project currently bundles every page statically (EROOM).
export default function Memographe() {
  const memographe = useMemographe()
  const { fadeOf, restore } = useMemory()
  const [journal, setJournal] = useState([])
  const [announcement, setAnnouncement] = useState('')
  const [glitching, setGlitching] = useState(false)
  const prevLevelRef = useRef(memographe.level)

  const addJournalEntry = (message) => {
    journalIdCounter += 1
    setJournal((prev) => [{ id: journalIdCounter, time: nowClock(), message }, ...prev].slice(0, 20))
  }

  // Shared by both the natural tick-driven transition (the effect below)
  // and the "Simuler un dépassement" button (which must react within the
  // same click, not wait for the next tick) — one place, not two copies.
  const reactToLevelChange = (fromLevel, toLevel, journalPrefix) => {
    setAnnouncement(`Le Mémographe passe de ${LEVEL_LABEL[fromLevel]} à ${LEVEL_LABEL[toLevel]}.`)
    if (toLevel !== 'alerte') return

    setGlitching(true)
    setTimeout(() => setGlitching(false), 900)

    // The reaction: restore the most faded future memory still waiting
    // to be remembered. Minimal coupling with memory.jsx — this only
    // ever calls the existing restore(), never touches how fading works.
    const toRestore = exhibits.find((e) => e.type === 'future' && fadeOf(e) > 0)
    addJournalEntry(
      toRestore
        ? `${journalPrefix} — restauration automatique de « ${toRestore.title} ».`
        : `${journalPrefix} — aucun souvenir du futur n'avait besoin d'être restauré.`,
    )
    if (toRestore) restore(toRestore.id)
  }

  // React only to a genuine STATE change, not every 1s tick — otherwise
  // the aria-live region would read out a number every second.
  useEffect(() => {
    if (memographe.level === prevLevelRef.current) return
    const prev = prevLevelRef.current
    prevLevelRef.current = memographe.level
    reactToLevelChange(prev, memographe.level, "Seuil d'alerte dépassé")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memographe.level])

  const handleForce = () => {
    const prev = prevLevelRef.current
    memographe.forceAlert()
    // forceAlert() already flips the level to 'alerte', but the effect
    // above only runs after this render commits — for the brief's "must
    // react within this very click" guarantee, update the ref and react
    // right here too. The effect then sees level === prevLevelRef and
    // no-ops, so the reaction never fires twice for one exceedance.
    if (prev !== 'alerte') {
      prevLevelRef.current = 'alerte'
      reactToLevelChange(prev, 'alerte', 'Dépassement simulé')
    }
  }

  const handleReset = () => {
    memographe.reset()
    prevLevelRef.current = 'normal'
    setAnnouncement('Simulation réinitialisée.')
    addJournalEntry('Simulation réinitialisée par la visiteuse ou le visiteur.')
  }

  const trendWord = memographe.history.length > 1
    ? (memographe.value > memographe.history[memographe.history.length - 2] ? 'en hausse' : 'en baisse')
    : 'stable'

  return (
    <section className={`memographe-page ${glitching ? 'glitch-flash' : ''}`}>
      <p className="eyebrow">Ctrl+Alt+Lab — jumeau numérique</p>
      <h1>Le Mémographe</h1>
      <p className="lead">
        Un capteur imaginé pour ce musée : il mesure, en continu, à quelle vitesse la mémoire
        collective d'une réussite humaine s'efface — le pendant physique du mécanisme de
        souvenirs qui s'estompent déjà sur tout le site.
      </p>

      <div className="memographe-identity card">
        <h2>Fiche d'identité</h2>
        <dl className="identity-list">
          <div><dt>Ce qu'il mesure</dt><dd>L'« indice d'oubli » collectif, de 0 (tout le monde se souvient) à 100 (le souvenir a disparu des conversations), salle par salle.</dd></div>
          <div><dt>Installé</dt><dd>Dans le hall, salle Communication &amp; Savoir — point de passage de toutes les visites, pour capter l'ambiance globale du musée.</dd></div>
          <div><dt>Pourquoi c'est utile</dt><dd>
            Face à l'enjeu de transmettre la mémoire collective d'une génération à l'autre, savoir
            <em> quand </em> un souvenir commence réellement à s'effacer permet d'agir avant qu'il
            ne soit trop tard — ici, en restaurant automatiquement l'exposition la plus menacée.
          </dd></div>
        </dl>

        <h3>Matériel prévu <span className="badge">n'existe pas encore</span></h3>
        <p className="muted">
          Le jumeau numérique ci-dessous est une simulation logicielle. L'appareil physique qu'il
          imite n'a jamais été construit ; voici ce qu'il lui faudrait :
        </p>
        <ul className="hardware-list">
          <li><strong>Microcontrôleur :</strong> ESP32-C3, faible consommation, Wi-Fi/BLE intégré.</li>
          <li><strong>Capteurs :</strong> niveau sonore ambiant, présence infrarouge (affluence), température/hygrométrie — trois proxys crédibles de « combien on parle encore de ce souvenir ».</li>
          <li><strong>Boîtier :</strong> bois recyclé ajouré, assorti au mobilier du musée.</li>
          <li><strong>Alimentation :</strong> petit panneau solaire + batterie LiFePO4, en cohérence avec la sobriété numérique du site.</li>
          <li><strong>Liaison :</strong> LoRaWAN basse consommation vers une passerelle du musée.</li>
        </ul>

        <h3>Télémétrie</h3>
        <dl className="identity-list telemetry">
          <div><dt>Identifiant capteur</dt><dd>MG-1-COM-003</dd></div>
          <div><dt>Signal</dt><dd>{(-55 - (memographe.elapsedMs / 4000) % 20).toFixed(0)} dBm</dd></div>
          <div><dt>Batterie</dt><dd>{(72 + 25 * Math.sin(memographe.elapsedMs / 60000)).toFixed(0)} %</dd></div>
          <div><dt>Dernier paquet</dt><dd>à l'instant</dd></div>
        </dl>
      </div>

      <div className="memographe-live card">
        <h2>Mesure en direct</h2>
        <div aria-live="polite" className="sr-only">{announcement}</div>

        {memographe.level === 'alerte' && (
          <p role="alert" className="memographe-alert-banner">
            🔴 Alerte : l'indice d'oubli dépasse le seuil critique — restauration automatique en cours.
          </p>
        )}

        <div className="memographe-readout">
          <Gauge value={memographe.value} />
          <div className="memographe-value">
            <span className="memographe-number" aria-hidden="true">{memographe.value.toFixed(0)}</span>
            <span className="memographe-status">
              {LEVEL_ICON[memographe.level]} {LEVEL_LABEL[memographe.level]}
            </span>
          </div>
        </div>
        <p className="sr-only">
          Indice d'oubli actuel : {memographe.value.toFixed(0)} sur 100, niveau {LEVEL_LABEL[memographe.level]},
          tendance {trendWord}.
        </p>

        <Sparkline history={memographe.history} />
        <p className="muted memographe-caption">Courbe des ~2 dernières minutes — lignes pointillées : seuils de vigilance et d'alerte.</p>

        <div className="memographe-actions">
          <button className="btn" onClick={handleForce}>⚠️ Simuler un dépassement</button>
          <button className="btn secondary" onClick={handleReset}>↺ Réinitialiser la simulation</button>
        </div>
      </div>

      <div className="memographe-journal-card card">
        <h2>Journal des évènements</h2>
        <EventJournal entries={journal} />
      </div>
    </section>
  )
}
