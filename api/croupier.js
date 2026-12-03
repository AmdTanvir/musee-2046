// Vercel serverless function (Node runtime, zero-config under /api).
// Optional LLM layer for the croupier's dialogue: if ANTHROPIC_API_KEY
// is configured, asks a small Claude model for one short, witty French
// line given this round's context. The key never reaches the client —
// it's only read here, server-side, from an environment variable.
//
// Contract: ALWAYS responds 200 with { line: string | null }, even on
// every failure mode (no key, network error, timeout, bad response) —
// so the front end can simply do `if (line) use it, else keep the
// local fallback line it's already showing`. Nothing about this
// endpoint is required for the site to work: see
// src/casino/croupier.js's local dialogue lines, which are the default
// and the whole game is fully playable without this file ever being
// configured or even reachable (e.g. in plain `npm run dev`, where
// Vite doesn't serve /api routes at all — the fetch just fails and the
// local line stays).

const OUTCOME_DESCRIPTIONS = {
  bluffCaught: 'Le visiteur vient de démasquer votre bluff.',
  bluffSucceeded: "Votre bluff a fonctionné, le visiteur s'est fait avoir.",
  truthBelieved: 'Vous disiez la vérité et le visiteur vous a cru.',
  truthDoubted: 'Vous disiez la vérité mais le visiteur a douté de vous.',
}

function buildPrompt({ outcomeKey, exhibitTitle, streak }) {
  const context = OUTCOME_DESCRIPTIONS[outcomeKey] ?? 'Une manche vient de se terminer.'
  return (
    `Tu es un croupier facétieux dans un musée-casino appelé "Le Casino du Temps". ` +
    `${context} L'exposition en jeu était : "${exhibitTitle}". ` +
    `Série de victoires actuelle du visiteur : ${streak ?? 0}. ` +
    `Réponds par UNE seule phrase courte et spirituelle, en français, dans le personnage ` +
    `d'un croupier malicieux mais jamais méchant. Pas de guillemets, pas d'explication, ` +
    `juste la phrase.`
  )
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ line: null, error: 'method not allowed' })
    return
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    // Expected in most deployments — this is an optional layer, not a
    // misconfiguration. 200 + null so the client treats it exactly like
    // any other "no AI line available" case.
    res.status(200).json({ line: null })
    return
  }

  const { outcomeKey, exhibitTitle, streak } = req.body ?? {}

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 3000)

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 60,
        messages: [{ role: 'user', content: buildPrompt({ outcomeKey, exhibitTitle, streak }) }],
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      res.status(200).json({ line: null })
      return
    }

    const data = await response.json()
    const line = data?.content?.[0]?.text?.trim() || null
    res.status(200).json({ line })
  } catch {
    // Timeout, network error, malformed response — all treated the
    // same: fall back silently, never surface an error to the visitor.
    res.status(200).json({ line: null })
  } finally {
    clearTimeout(timeoutId)
  }
}
