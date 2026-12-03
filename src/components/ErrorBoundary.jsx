import { Component } from 'react'

// React only lets a class component catch render errors
// (componentDidCatch/getDerivedStateFromError have no Hook equivalent).
// A full reload (not just a route change) is the safest recovery here:
// whatever crashed may have left other state (contexts, timers) in a
// bad spot too.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Musée 2046 — erreur interceptée par ErrorBoundary:', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="app">
        <main className="hero">
          <p className="eyebrow">Rien ne va plus</p>
          <h1>Une carte est tombée du jeu</h1>
          <p className="lead">
            Une erreur inattendue a interrompu la visite. Vos jetons, favoris et
            préférences sont sauvegardés — rechargez la page pour reprendre où
            vous en étiez.
          </p>
          <div className="actions">
            {/* A full reload, not a client-side route change: the crash may
                have left other state (contexts, timers) broken too, and
                ErrorBoundary doesn't re-attempt rendering children just
                because the hash changed. */}
            <button
              className="btn"
              onClick={() => {
                window.location.hash = '/'
                window.location.reload()
              }}
            >
              Retour à l'accueil
            </button>
          </div>
        </main>
      </div>
    )
  }
}
