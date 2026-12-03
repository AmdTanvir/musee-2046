# ☕ litha-coffee-loader

A modal loading animation shaped like an espresso machine filling a cup —
built for the **Litha Coffee Loading** défi at Nuit de l'Info 2026
(sponsored by [Litha Espresso Chartres](https://cafes-in.fr)).

Framework-agnostic, zero runtime dependencies, works via a plain
`<script>` tag or as an ES module / CommonJS import.

**Live demo:** `<your deployed site>/litha-coffee-loader/` — the demo page
ships in this repo's `public/litha-coffee-loader/`, so it goes live
automatically wherever the main site deploys. Fill in the exact URL here
before submitting.

## Install

```bash
npm install litha-coffee-loader
```

Or, with no build step at all:

```html
<script src="https://unpkg.com/litha-coffee-loader"></script>
```

## Usage

```js
import { LithaCoffeeLoader } from 'litha-coffee-loader'

const loader = new LithaCoffeeLoader({
  message: 'Chargement en cours…',
})

loader.show()               // indeterminate mode

// ...later, with real progress:
loader.setProgress(42)      // 0–100, switches to determinate mode
loader.setProgress(100)

// ...or when you don't have real progress, just:
loader.complete()           // fills the cup, shows the ready message, auto-hides

// Force-close at any time:
loader.hide()
```

Via a plain `<script>` tag, the same API is available on
`window.LithaCoffeeLoader`:

```html
<script src="./litha-coffee-loader.umd.js"></script>
<script>
  const loader = new LithaCoffeeLoader()
  loader.show()
</script>
```

### Real-world example — wrapping a fetch call

```js
const loader = new LithaCoffeeLoader({ message: 'Chargement des données…' })
loader.show()

fetch('/api/data')
  .then((res) => res.json())
  .then((data) => {
    loader.complete()
    render(data)
  })
  .catch(() => loader.hide())
```

### With real progress (e.g. a file upload)

```js
const loader = new LithaCoffeeLoader()
loader.show({ progress: 0 })

xhr.upload.onprogress = (e) => {
  loader.setProgress((e.loaded / e.total) * 100)
}
xhr.onload = () => loader.complete()
```

## API

### `new LithaCoffeeLoader(options?)`

| Option            | Type                              | Default                      | Description |
|-------------------|-----------------------------------|-------------------------------|--------------|
| `message`         | `string`                           | `'Préparation en cours…'`     | Text shown under the cup while indeterminate. |
| `readyMessage`    | `string`                           | `'Votre café est prêt ! ☕'`  | Text shown on `complete()`. |
| `messages`        | `string[] \| null`                 | `null`                         | If set, cycles through these messages every 2.6s instead of showing a static `message` (good for humorous rotating text). |
| `drink`           | `'espresso' \| 'long' \| 'cappuccino'` | `'espresso'`               | Changes cup width and liquid color; `cappuccino` also renders a foam layer. |
| `colors`          | `object`                           | Litha-inspired defaults       | `{ primary, cream, accent, surface, text }` — override any subset. |
| `closeOnComplete` | `boolean`                          | `true`                         | Auto-hide after `complete()`. |
| `autoCloseDelay`  | `number` (ms)                      | `1800`                         | Delay before auto-hide. |
| `container`       | `HTMLElement`                      | `document.body`                | Where the modal mounts. |

### Methods

- **`show(overrides?)`** — opens the modal. Pass `{ progress: 0 }` to start in determinate mode instead of indeterminate; any other option here overrides the constructor options for this showing.
- **`setProgress(percent)`** — sets real progress (clamped to 0–100) and switches out of indeterminate mode.
- **`complete(message?)`** — fills the cup to 100%, shows `readyMessage` (or your own), then auto-hides unless `closeOnComplete: false`.
- **`hide()`** — closes and removes the modal. Safe to call even if it isn't open.
- **`destroy()`** — same as `hide()`, plus drops the internal reference. Call this if you're done with the instance for good.

## Customization

Colors are a best-effort "espresso + cream" palette inspired by the
sponsor's theme — swap in the exact Litha Espresso brand colors if you
have their style guide:

```js
new LithaCoffeeLoader({
  colors: {
    primary: '#4a2c1e',  // machine body
    cream: '#e8d5b7',    // cup rim / foam
    accent: '#b5651d',   // machine power light
    surface: '#2b1a12',  // modal background
    text: '#fff8ef',     // modal text
  },
})
```

Three drinks are built in (`espresso`, `long`, `cappuccino`), each with a
different cup width and liquid shade.

## Accessibility

- The modal uses `role="dialog"` / `aria-modal="true"`, and the message
  text is an `aria-live="polite"` region so screen readers announce
  status changes.
- Focus moves to the dialog on `show()` and returns to whatever was
  focused before, on `hide()`.
- **`prefers-reduced-motion: reduce`** is fully respected: the pouring
  stream and steam animations are disabled, and the cup fill/modal
  transitions become instant rather than animated — progress is still
  communicated (the fill level and percentage text), just without motion.
- Layout is fluid (`min(92vw, 320px)`) so it fits small screens without
  overflow.

## Development

```bash
npm install
npm run build   # produces dist/*.esm.js, *.cjs, *.umd.js
npm test        # vitest, jsdom environment
npm run demo    # serves demo/ locally
```

Source is a single file, `src/litha-coffee-loader.js` — plain DOM APIs,
no framework, styles injected once via a singleton `<style>` tag so
multiple instances never duplicate CSS.

## Using it from React / Vue / Angular

Since this is plain JS with no framework dependency, it drops into any
of them the same way:

```jsx
// React
useEffect(() => {
  const loader = new LithaCoffeeLoader()
  return () => loader.destroy()
}, [])
```

```vue
<!-- Vue -->
<script setup>
import { onMounted, onUnmounted } from 'vue'
let loader
onMounted(() => { loader = new LithaCoffeeLoader() })
onUnmounted(() => loader?.destroy())
</script>
```

## License

MIT
