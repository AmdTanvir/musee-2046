import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // packages/litha-coffee-loader has its own package.json, its own
    // jsdom-based vitest config, and its own `npm test` — it's a
    // separate publishable package, tested independently of the museum
    // app's own test suite.
    exclude: ['**/node_modules/**', 'packages/**'],
  },
})
