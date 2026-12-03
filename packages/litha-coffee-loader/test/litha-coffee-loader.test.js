import { beforeEach, describe, expect, it } from 'vitest'
import { LithaCoffeeLoader } from '../src/litha-coffee-loader.js'

beforeEach(() => {
  document.body.innerHTML = ''
  document.getElementById('litha-coffee-loader-styles')?.remove()
})

describe('LithaCoffeeLoader', () => {
  it('mounts a dialog into the DOM on show()', () => {
    const loader = new LithaCoffeeLoader()
    loader.show()
    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
  })

  it('injects styles exactly once even across multiple instances', () => {
    new LithaCoffeeLoader().show()
    new LithaCoffeeLoader().show()
    expect(document.querySelectorAll('#litha-coffee-loader-styles')).toHaveLength(1)
  })

  it('starts indeterminate (no percentage shown) by default', () => {
    const loader = new LithaCoffeeLoader()
    loader.show()
    expect(document.querySelector('.lcl-percent').textContent).toBe('')
  })

  it('switches to determinate mode and clamps progress to 0-100', () => {
    const loader = new LithaCoffeeLoader()
    loader.show()

    loader.setProgress(42)
    expect(document.querySelector('.lcl-percent').textContent).toBe('42%')

    loader.setProgress(150)
    expect(document.querySelector('.lcl-percent').textContent).toBe('100%')

    loader.setProgress(-30)
    expect(document.querySelector('.lcl-percent').textContent).toBe('0%')
  })

  it('complete() fills to 100% and shows the ready message', () => {
    const loader = new LithaCoffeeLoader({ closeOnComplete: false })
    loader.show()
    loader.complete()
    expect(document.querySelector('.lcl-percent').textContent).toBe('100%')
    expect(document.querySelector('.lcl-message').textContent).toContain('prêt')
  })

  it('complete() auto-hides after the configured delay', async () => {
    const loader = new LithaCoffeeLoader({ closeOnComplete: true, autoCloseDelay: 10 })
    loader.show()
    loader.complete()
    await new Promise((r) => setTimeout(r, 400))
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('hide() removes the dialog and is safe to call when not shown', () => {
    const loader = new LithaCoffeeLoader()
    expect(() => loader.hide()).not.toThrow()

    loader.show()
    loader.hide()
    return new Promise((resolve) => {
      setTimeout(() => {
        expect(document.querySelector('[role="dialog"]')).toBeNull()
        resolve()
      }, 400)
    })
  })

  it('respects a custom message and drink option', () => {
    const loader = new LithaCoffeeLoader({ message: 'Un instant…', drink: 'cappuccino' })
    loader.show()
    expect(document.querySelector('.lcl-message').textContent).toBe('Un instant…')
    expect(document.querySelector('.lcl-cup-foam')).not.toBeNull()
  })
})
