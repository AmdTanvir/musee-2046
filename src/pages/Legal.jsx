// For the "Conforme by design" challenge — fill in your real team details.
export default function Legal() {
  return (
    <section className="exhibit">
      <h1>Mentions légales & confidentialité</h1>

      <h2>Éditeur</h2>
      <p>Site réalisé par l'équipe Les derniers sont les meilleurs lors de la Nuit de l'Info 2026.</p>

      <h2>Hébergement</h2>
      <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>

      <h2>Données personnelles</h2>
      <p>
        Ce site ne collecte aucune donnée personnelle, n'utilise aucun cookie de suivi et
        aucun outil de mesure d'audience. Vos préférences d'affichage (contraste, taille du
        texte) restent uniquement dans votre navigateur.
      </p>
      <p>
        Le Casino du Temps (jetons de mémoire, avatar, préférences de son et de thème,
        progression de la roulette et du croupier) fonctionne sur le même principe : tout
        est stocké uniquement dans le <code>localStorage</code> de votre appareil, jamais
        envoyé à un serveur, jamais partagé. Vider les données de ce site dans votre
        navigateur efface entièrement votre progression.
      </p>
      <p>
        Une seule exception, optionnelle : si l'équipe a configuré une clé d'API Anthropic
        côté serveur, le jeu « Vrai ou Futur ? » peut demander à un modèle Claude de générer
        une réplique du croupier. Cette requête envoie uniquement le contexte de la manche
        (le résultat, le titre de l'exposition, votre série de victoires) — jamais de donnée
        personnelle, jamais votre identité ni votre appareil. Le jeu fonctionne entièrement
        sans cette fonctionnalité : en son absence, le croupier utilise ses répliques
        locales, écrites à l'avance.
      </p>

      <p>
        Vos favoris (♥), votre historique de consultation récente et votre historique du
        Casino du Temps (<code>/#/historique</code>) suivent le même principe : stockés
        uniquement dans le <code>localStorage</code> de votre appareil, jamais envoyés à un
        serveur. Ils ne servent qu'à vous — personne d'autre ne peut les voir.
      </p>
      <p>
        Le Mémographe (<code>/#/memographe</code>) est une simulation entièrement locale : aucun
        capteur réel, aucune donnée envoyée où que ce soit. Le Carnet de l'enquêteur
        (<code>/#/carnet</code>) suit la même règle : votre progression reste uniquement dans le
        <code> localStorage</code> de votre appareil.
      </p>

      <h2>Contact</h2>
      <p> amdtanvir.002@gmail.com et samuel.onum1@gmail.com</p>
    </section>
  )
}
