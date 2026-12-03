/**
 * Litha Coffee Loader — a modal loading animation shaped like an espresso
 * machine filling a cup, built for the "Litha Coffee Loading" défi
 * (Nuit de l'Info 2026, sponsored by Litha Espresso Chartres).
 *
 * Zero dependencies, framework-agnostic: works with plain <script> tags,
 * any bundler, or inside a React/Vue/Angular component via a ref.
 */

const STYLE_ID = 'litha-coffee-loader-styles'

const DRINKS = {
  espresso: { label: 'Espresso', cupWidth: 64, liquidColor: '#4a2c1e' },
  long: { label: 'Café long', cupWidth: 64, liquidColor: '#6a3d26' },
  cappuccino: { label: 'Cappuccino', cupWidth: 88, liquidColor: '#8a5a3a', foam: true },
}

const DEFAULT_COLORS = {
  // Best-effort "Litha Espresso"-inspired palette (espresso brown + warm
  // cream) — swap for the sponsor's exact brand colors if/when available.
  primary: '#4a2c1e',
  cream: '#e8d5b7',
  accent: '#b5651d',
  surface: '#2b1a12',
  text: '#fff8ef',
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
.lcl-overlay {
  position: fixed; inset: 0; z-index: 2147483000;
  display: flex; align-items: center; justify-content: center;
  background: rgba(10, 6, 4, 0.72);
  opacity: 0; transition: opacity .25s ease;
  padding: 1rem;
}
.lcl-overlay.lcl-open { opacity: 1; }
.lcl-modal {
  background: var(--lcl-surface); color: var(--lcl-text);
  border-radius: 20px; padding: 1.75rem 1.5rem 1.5rem;
  width: min(92vw, 320px); text-align: center;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  box-shadow: 0 20px 60px rgba(0,0,0,.5);
  transform: translateY(12px) scale(.97); transition: transform .25s ease;
}
.lcl-overlay.lcl-open .lcl-modal { transform: translateY(0) scale(1); }
.lcl-machine { width: 140px; height: 150px; margin: 0 auto; position: relative; }
.lcl-machine-body {
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 86px; height: 48px; background: var(--lcl-primary);
  border-radius: 10px 10px 4px 4px;
}
.lcl-machine-body::before {
  content: ''; position: absolute; top: 10px; left: 50%; transform: translateX(-50%);
  width: 14px; height: 14px; border-radius: 50%; background: var(--lcl-accent);
}
.lcl-spout {
  position: absolute; top: 46px; left: 50%; transform: translateX(-50%);
  width: 6px; height: 14px; background: var(--lcl-primary); border-radius: 0 0 3px 3px;
}
.lcl-stream {
  position: absolute; top: 58px; left: 50%; transform: translateX(-50%);
  width: 4px; height: 46px; border-radius: 2px;
  background: linear-gradient(var(--lcl-liquid), var(--lcl-liquid) 50%, transparent 50%);
  background-size: 100% 10px;
  opacity: 0; animation: lcl-flow .5s linear infinite;
}
.lcl-overlay.lcl-pouring .lcl-stream { opacity: 1; }
@keyframes lcl-flow { from { background-position-y: 0; } to { background-position-y: 10px; } }
.lcl-cup {
  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
  width: var(--lcl-cup-width, 64px); height: 58px;
  border: 3px solid var(--lcl-cream); border-top: none;
  border-radius: 0 0 14px 14px;
  overflow: hidden; background: rgba(255,255,255,.04);
}
.lcl-cup-fill {
  position: absolute; bottom: 0; left: 0; width: 100%;
  height: var(--lcl-fill, 0%);
  background: var(--lcl-liquid);
  transition: height .4s ease;
}
.lcl-cup-foam {
  position: absolute; left: 0; width: 100%; height: 8px;
  bottom: var(--lcl-fill, 0%);
  background: var(--lcl-cream); opacity: .9; border-radius: 4px;
  transition: bottom .4s ease;
}
.lcl-handle {
  position: absolute; bottom: 10px; right: -16px; width: 16px; height: 22px;
  border: 3px solid var(--lcl-cream); border-left: none; border-radius: 0 10px 10px 0;
}
.lcl-steam span {
  position: absolute; bottom: 58px; width: 4px; height: 14px; border-radius: 4px;
  background: rgba(255,255,255,.5); opacity: 0;
  animation: lcl-steam 2.2s ease-in infinite;
}
.lcl-steam span:nth-child(1) { left: calc(50% - 10px); animation-delay: 0s; }
.lcl-steam span:nth-child(2) { left: calc(50% - 1px); animation-delay: .5s; }
.lcl-steam span:nth-child(3) { left: calc(50% + 8px); animation-delay: 1s; }
@keyframes lcl-steam {
  0% { opacity: 0; transform: translateY(0) scaleX(1); }
  30% { opacity: .6; }
  100% { opacity: 0; transform: translateY(-34px) scaleX(1.6); }
}
.lcl-message { margin: 1rem 0 .25rem; font-weight: 600; min-height: 1.3em; }
.lcl-percent { font-variant-numeric: tabular-nums; opacity: .75; font-size: .9em; }

@media (prefers-reduced-motion: reduce) {
  .lcl-overlay, .lcl-modal, .lcl-cup-fill, .lcl-cup-foam { transition: none !important; }
  .lcl-stream, .lcl-steam span { animation: none !important; opacity: 0 !important; }
}
`
  document.head.appendChild(style)
}

export class LithaCoffeeLoader {
  constructor(options = {}) {
    this.options = {
      message: 'Préparation en cours…',
      readyMessage: 'Votre café est prêt ! ☕',
      drink: 'espresso',
      messages: null,
      colors: {},
      closeOnComplete: true,
      autoCloseDelay: 1800,
      container: typeof document !== 'undefined' ? document.body : null,
      ...options,
    }
    this._messageTimer = null
    this._autoCloseTimer = null
    this._lastFocused = null
    this._mounted = false
    this._progress = null // null = indeterminate
  }

  _build() {
    injectStyles()

    const colors = { ...DEFAULT_COLORS, ...this.options.colors }
    const drink = DRINKS[this.options.drink] || DRINKS.espresso

    const overlay = document.createElement('div')
    overlay.className = 'lcl-overlay'
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.setAttribute('aria-label', drink.label)
    overlay.style.setProperty('--lcl-primary', colors.primary)
    overlay.style.setProperty('--lcl-cream', colors.cream)
    overlay.style.setProperty('--lcl-accent', colors.accent)
    overlay.style.setProperty('--lcl-surface', colors.surface)
    overlay.style.setProperty('--lcl-text', colors.text)
    overlay.style.setProperty('--lcl-liquid', drink.liquidColor)
    overlay.style.setProperty('--lcl-cup-width', `${drink.cupWidth}px`)

    overlay.innerHTML = `
      <div class="lcl-modal">
        <div class="lcl-machine">
          <div class="lcl-machine-body"></div>
          <div class="lcl-spout"></div>
          <div class="lcl-stream"></div>
          <div class="lcl-steam"><span></span><span></span><span></span></div>
          <div class="lcl-cup">
            <div class="lcl-cup-fill"></div>
            ${drink.foam ? '<div class="lcl-cup-foam"></div>' : ''}
            <div class="lcl-handle"></div>
          </div>
        </div>
        <p class="lcl-message" aria-live="polite"></p>
        <p class="lcl-percent" aria-hidden="true"></p>
      </div>
    `

    this._overlay = overlay
    this._fill = overlay.querySelector('.lcl-cup-fill')
    this._foam = overlay.querySelector('.lcl-cup-foam')
    this._messageEl = overlay.querySelector('.lcl-message')
    this._percentEl = overlay.querySelector('.lcl-percent')
  }

  _setMessage(text) {
    if (this._messageEl) this._messageEl.textContent = text
  }

  _cycleMessages() {
    const list = this.options.messages
    if (!list || !list.length) return
    let i = 0
    this._setMessage(list[0])
    this._messageTimer = setInterval(() => {
      i = (i + 1) % list.length
      this._setMessage(list[i])
    }, 2600)
  }

  /** Opens the modal. Starts in indeterminate mode unless `progress` is given. */
  show(overrides = {}) {
    Object.assign(this.options, overrides)
    if (!this._overlay) this._build()
    if (!this._mounted) {
      this.options.container.appendChild(this._overlay)
      this._mounted = true
    }

    this._lastFocused = document.activeElement
    this._overlay.classList.add('lcl-pouring')

    if (typeof overrides.progress === 'number') {
      this.setProgress(overrides.progress)
    } else {
      this._progress = null
      this._fill.style.setProperty('--lcl-fill', '8%')
      this._percentEl.textContent = ''
      if (this.options.messages) this._cycleMessages()
      else this._setMessage(this.options.message)
    }

    requestAnimationFrame(() => this._overlay.classList.add('lcl-open'))
    this._overlay.setAttribute('tabindex', '-1')
    this._overlay.focus()
    return this
  }

  /** Sets real 0–100 progress — switches out of indeterminate mode. */
  setProgress(percent) {
    if (!this._overlay) this._build()
    const clamped = Math.max(0, Math.min(100, percent))
    this._progress = clamped
    this._fill.style.setProperty('--lcl-fill', `${clamped}%`)
    if (this._foam) this._foam.style.setProperty('--lcl-fill', `${clamped}%`)
    this._percentEl.textContent = `${Math.round(clamped)}%`
    if (clamped >= 100) this._overlay.classList.remove('lcl-pouring')
    return this
  }

  /** Fills the cup to 100%, shows the ready message, and (by default) auto-hides. */
  complete(message) {
    this.setProgress(100)
    this._setMessage(message || this.options.readyMessage)
    if (this._messageTimer) clearInterval(this._messageTimer)
    if (this.options.closeOnComplete) {
      this._autoCloseTimer = setTimeout(() => this.hide(), this.options.autoCloseDelay)
    }
    return this
  }

  /** Closes and removes the modal from the DOM. Safe to call repeatedly. */
  hide() {
    if (this._messageTimer) clearInterval(this._messageTimer)
    if (this._autoCloseTimer) clearTimeout(this._autoCloseTimer)
    if (!this._overlay || !this._mounted) return this

    this._overlay.classList.remove('lcl-open')
    const el = this._overlay
    const onEnd = () => {
      el.remove()
      this._mounted = false
    }
    el.addEventListener('transitionend', onEnd, { once: true })
    // Fallback in case transitionend doesn't fire (e.g. reduced motion).
    setTimeout(onEnd, 300)

    if (this._lastFocused && typeof this._lastFocused.focus === 'function') {
      this._lastFocused.focus()
    }
    return this
  }

  /** Fully tears down the instance — removes DOM and clears timers. */
  destroy() {
    this.hide()
    this._overlay = null
  }
}

export function createLithaCoffeeLoader(options) {
  return new LithaCoffeeLoader(options)
}

export default LithaCoffeeLoader
