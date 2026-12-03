// Builds three output formats from the single ESM source, so the package
// works via <script> tags, CommonJS require(), and modern ESM imports.
import { build } from 'esbuild'

const entry = 'src/litha-coffee-loader.js'

await build({
  entryPoints: [entry],
  outfile: 'dist/litha-coffee-loader.esm.js',
  format: 'esm',
  bundle: true,
  minify: true,
  sourcemap: true,
})

await build({
  entryPoints: [entry],
  outfile: 'dist/litha-coffee-loader.cjs',
  format: 'cjs',
  bundle: true,
  minify: true,
  sourcemap: true,
})

await build({
  entryPoints: [entry],
  outfile: 'dist/litha-coffee-loader.umd.js',
  format: 'iife',
  globalName: 'LithaCoffeeLoader',
  bundle: true,
  minify: true,
  sourcemap: true,
  // So <script src="...umd.js"> exposes window.LithaCoffeeLoader.LithaCoffeeLoader
  // as a usable class, not just the default export under a nested key.
  footer: { js: 'if (typeof window !== "undefined") { window.LithaCoffeeLoader = Object.assign(LithaCoffeeLoader.default, LithaCoffeeLoader); }' },
})

console.log('Built dist/litha-coffee-loader.{esm.js,cjs,umd.js}')
