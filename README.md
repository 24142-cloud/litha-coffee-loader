# Litha Coffee Loading ☕

> « Faites couler le café, pas les performances ! » — Nuit de l'Info 2026 · Litha Espresso Chartres

A **framework-free** modal loader: a Litha espresso machine brews your coffee while your app works.
Pure JavaScript + inline SVG + CSS. No dependencies, no images, no animation library.

**Live demo:** [litha-coffee-loader-three.vercel.app](https://litha-coffee-loader-three.vercel.app) · **npm:** [@aminetoubella/litha-coffee-loader](https://www.npmjs.com/package/@aminetoubella/litha-coffee-loader) · **GitHub:** [24142-cloud/litha-coffee-loader](https://github.com/24142-cloud/litha-coffee-loader)

**The machine:** walnut side panels, a cup-warmer rail with demitasse cups, a control panel with a two-line display and a brass pressure gauge, three stage lamps (Préchauffe · Extraction · Prêt), a copper LITHA badge, a steam wand, an LED cup light, a double spout and a tapered double-wall glass (visible ~4 px wall, thick base, inner-wall and base highlights, a leaf + drink-name mark on the front that is uncovered from the bottom as the coffee rises). The base carries a leaf and a sailboat, a nod to Litha's roasting and sail-cargo story.

**The portafilter moves with the brew:** it swings up and locks in when the loader opens (or when you switch drink), trembles very slightly under pressure while coffee pours, and settles with a small bounce when the coffee is ready. Under reduced motion it stays still.

**Three distinct drinks:** espresso in a short double-wall glass with a thick tiger-flecked crema and a dark, quick pour; café long in a tall glass with a lighter body, thinner crema, a slimmer stream and a slower pour rhythm; cappuccino in a wide glass on a saucer, with a milky body, foam that fills to the rim and rises into a cocoa-dusted dome when ready, plus puffs from the steam wand. Each drink also has its own rhythm (espresso 4.4 s loop, café long 7.6 s, cappuccino 6.4 s), a drink chip under the machine (« Espresso · court et intense », « Café long · long et doux », « Cappuccino · café + lait moussé »), and the cappuccino adds a milk stage: from ~50 % the stream turns to wide, white steamed milk and the heading says so. Headings, the machine display, the chip and the glass mark follow the choice.

**The brew, stage by stage:** warm-up (temperature climbs, lamp breathes, a few coffee beans fly into the machine, no cup under the spout yet) → grinding (the display reads MOUTURE, the group head buzzes, the beans stop) → the empty cup glides in with a slight lean (8° at most), sways once just past upright and settles level (0°) under the spout, always clipped to the brewing area → pre-infusion (thin drips at ~2 bar) → extraction (9 bar, the streams widen, crema thickens, the warm glow grows with the fill) → last drops (the stream thins and turns blonde, pressure falls) → ready (the flow stops cleanly, a light sweep crosses the glass, sparkles and a soft burst, steam rises, the "Prêt" lamp lights).

- **Progress bar**: a pill-shaped track, an accent-coloured fill, a clear rounded percentage readout (0%–100%) and a miniature tapered glass in the drink's own coffee and crema colours that walks along the bar with the real percentage, paces back and forth in indeterminate mode, and stands still under reduced motion (decorative, hidden from screen readers)
- **Two modes**: indeterminate (endless "pour a cup, serve it, pour the next" loop) and real **0–100 %** progress
- **Programmatic API**: `start()`, `setProgress()`, `complete()`, `stop()`, `track(promise)`…
- **Drinks**: espresso, café long (lungo), cappuccino
- **Litha copy**: the rotating messages tell Litha Espresso's published story (slow artisanal roasting, wood-pellet roaster, coffee shipped by sail, blends co-created with a MOF roaster, better-paid producers, recyclable or compostable pods); see [Sources](#sources)
- **Extras**: steam, crema / cocoa, coffee beans, lighting (warm glow, LED cup light, glass reflections, ready burst), FR/EN copy, `tone: "fun"` developer jokes, opt-in synthesised sound (boiler, pump, pour, last drops, warm ready chime) with volume and mute
- **Works everywhere**: plain JS, `<script>` tag, a `<litha-coffee-loader>` custom element for **Vue, Angular, Svelte**, and a thin **React** wrapper
- **Accessible**: dialog semantics, focus management, Escape (once ready), live announcements, WCAG-contrast accent colours, `prefers-reduced-motion`
- **Compact text**: the machine and the progress bar get the space. One short heading, one status line (never wraps: every built-in line fits from 360 px wide; a longer custom line ends with an ellipsis, and the full text stays in the DOM for screen readers), no tagline by default
- **Responsive**: phones, tablets, short landscape screens
- **Light**: 17.2 KB gzipped for the core, 18.6 KB (budget 19 KB) for the all-in-one `<script>` build (core + custom element). React wrapper: +0.6 KB. In indeterminate mode the animation is pure CSS: 0 JavaScript renders per second
- **Tested**: 51 unit tests + 41 browser tests (Chromium via Playwright), `npm test`

**Live demo:** <https://litha-coffee-loader-three.vercel.app>. Locally: `demo/index.html` (after `npm run build`) or the self-contained `demo-dist/index.html`; see [Demo page](#demo-page).

## Nuit de l'Info 2026: Litha Coffee Loading checklist

Every expectation of the challenge, and where it is covered:

| Expected | How | Docs |
| --- | --- | --- |
| Installable, framework-independent package | `npm install @aminetoubella/litha-coffee-loader`, or one `<script>` tag from jsDelivr. Vanilla core with no dependencies, a `<litha-coffee-loader>` custom element for Vue, Angular and Svelte, an optional React wrapper | [Install](#install) |
| Start and stop from JavaScript | `loader.start()`, `loader.stop()` (abort), `loader.complete()` (ready state), `loader.close()` | [API](#api) |
| Indeterminate mode | `loader.start()` with no argument: endless "pour, serve, pour the next" loop, pure CSS | [Quick start](#quick-start-vanilla-js) |
| 0–100 % progress | `loader.start({ progress: 0 })`, then `loader.setProgress(n)`; ready at 100 | [API](#api) |
| Drinks | `drink: "espresso"`, `"lungo"` (café long) or `"cappuccino"` | [Options](#options) |
| Colours | `accentColor`, `colors: { machine, trim, bg, ink, muted }`, CSS custom properties; WCAG contrast is kept automatically | [Theming](#theming-with-css-custom-properties) |
| Custom messages | `messages: { ready: "…", tips: ["…"] }` with a `{drink}` placeholder; French and English built in | [Options](#options) |
| Humorous tone | `tone: "fun"` (coffee × developer jokes), opt-in | [Options](#options) |
| Optional sound | `sound: true` (off by default), `volume`, `muted`, `setMuted()` | [Options](#options) |
| Visual extras | steam, crema, coffee beans, flying beans, lighting | [Options](#options) |
| Accessibility | dialog semantics, focus management, live announcements, `prefers-reduced-motion` followed live (`motion: "reduce"` forces it) | [Accessibility](#accessibility) |
| Lightweight | 18.6 KB gzipped all-in-one, 19 KB budget enforced by the build | [Performance](#performance) |
| Tested | `npm test`: 51 unit tests + 41 browser tests | [Scripts](#scripts) |
| Live demo | <https://litha-coffee-loader-three.vercel.app> | [Demo page](#demo-page) |

---

## Install

```bash
npm install @aminetoubella/litha-coffee-loader
```

Or with a plain `<script>` tag (exposes `window.LithaCoffeeLoader`):

```html
<script src="https://cdn.jsdelivr.net/npm/@aminetoubella/litha-coffee-loader/dist/litha-coffee-loader.iife.js"></script>
```

## Quick start (vanilla JS)

```js
import { createCoffeeLoader } from "@aminetoubella/litha-coffee-loader";

const loader = createCoffeeLoader({ drink: "espresso", locale: "fr" });

// Unknown duration → indeterminate loop
loader.start();
await doSomething();
loader.complete();          // flow stops, steam rises, a "Fermer" button appears

// Known progress → 0–100 %
loader.start({ progress: 0 });
upload.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100); // ready at 100

// Or let it follow a promise
const data = await loader.track(fetch("/api/data").then((r) => r.json()));

// Abort: close at once, without the ready state
loader.stop();
```

### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@aminetoubella/litha-coffee-loader/dist/litha-coffee-loader.iife.js"></script>
<script>
  const loader = LithaCoffeeLoader.createCoffeeLoader({ drink: "cappuccino" });
  loader.start();
  setTimeout(() => loader.complete(), 4000);
</script>
```

## Vue, Angular, Svelte, plain HTML: `<litha-coffee-loader>`

A framework-neutral custom element. Register it once:

```js
import "@aminetoubella/litha-coffee-loader/element/define"; // registers <litha-coffee-loader>
// or: import { defineCoffeeLoaderElement } from "@aminetoubella/litha-coffee-loader/element";
//     defineCoffeeLoaderElement("my-coffee-loader");
```

The `<script>` (IIFE) build registers it automatically.

| Attribute / property | |
| --- | --- |
| `open` | Show the modal. Opening starts a fresh brew. Removed automatically when the user dismisses it. |
| `progress` | 0–100. **Absent = indeterminate.** |
| `indeterminate`, `ready` | Force the loop / the ready state. |
| `drink`, `locale`, `tone`, `theme`, `accent-color` | Same as the JS options. |
| `steam`, `crema`, `beans`, `grains`, `steps`, `tips`, `sound`, `close-on-escape`, `close-on-backdrop` | Booleans: present = on, `="false"` = off. |
| `auto-close-delay`, `ready-at`, `warmup`, `tip-interval` | Numbers. |
| `messages`, `colors` | Properties only (objects). |

Methods: `start()`, `stop()`, `complete()`, `setProgress(n)`, `setIndeterminate()`, `track(promise)`, `update(options)`, and `el.loader` for the full core API.
Events (bubbling): `litha-open`, `litha-ready`, `litha-close`, `litha-progress` (`event.detail.progress`).

### Plain HTML

```html
<litha-coffee-loader id="coffee" drink="lungo" tone="fun"></litha-coffee-loader>
<script src="https://cdn.jsdelivr.net/npm/@aminetoubella/litha-coffee-loader/dist/litha-coffee-loader.iife.js"></script>
<script>
  const coffee = document.getElementById("coffee");
  coffee.track(fetch("/api/data"));            // or: coffee.open = true; coffee.progress = 42;
</script>
```

### Vue 3

Tell Vue that `litha-coffee-loader` is a custom element (Vite):

```js
// vite.config.js
import vue from "@vitejs/plugin-vue";
export default {
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "litha-coffee-loader" } } })],
};
```

```vue
<script setup>
import { ref } from "vue";
import "@aminetoubella/litha-coffee-loader/element/define";

const loading = ref(false);
const pct = ref(null); // null = indeterminate

async function upload(file) {
  loading.value = true;
  pct.value = 0;
  await sendWithProgress(file, (p) => (pct.value = p)); // reaching 100 shows "ready"
}
</script>

<template>
  <button @click="upload(file)">Envoyer</button>
  <litha-coffee-loader
    :open="loading"
    :progress="pct"
    drink="cappuccino"
    tone="fun"
    :messages="{ ready: 'Fichier envoyé, café servi !' }"
    @litha-close="loading = false"
  />
</template>
```

### Angular (standalone)

```ts
// app.component.ts
import { Component, CUSTOM_ELEMENTS_SCHEMA, signal } from "@angular/core";
import "@aminetoubella/litha-coffee-loader/element/define";

@Component({
  selector: "app-root",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <button (click)="save()">Enregistrer</button>
    <litha-coffee-loader
      [open]="loading()"
      [progress]="progress()"
      drink="espresso"
      locale="fr"
      (litha-close)="loading.set(false)">
    </litha-coffee-loader>
  `,
})
export class AppComponent {
  loading = signal(false);
  progress = signal<number | null>(null); // null = indeterminate

  async save() {
    this.progress.set(null); // fresh indeterminate brew
    this.loading.set(true);
    await fetch("/api/save", { method: "POST" });
    this.progress.set(100); // ready state, then the user clicks "Fermer"
  }
}
```

Prefer a service? Use the core directly:

```ts
import { Injectable } from "@angular/core";
import { createCoffeeLoader } from "@aminetoubella/litha-coffee-loader";

@Injectable({ providedIn: "root" })
export class CoffeeLoaderService {
  private loader = createCoffeeLoader({ drink: "lungo" });
  track<T>(p: Promise<T>) { return this.loader.track(p); }
}
```

## React (optional)

React is an **optional** peer dependency; the core never imports it.

```jsx
import { LithaCoffeeLoader } from "@aminetoubella/litha-coffee-loader/react";

<LithaCoffeeLoader
  isOpen={loading}
  progress={pct}            // omit (or pass `indeterminate`) for the endless loop
  drink="lungo"
  autoCloseDelay={3000}
  onClose={() => setLoading(false)}
/>;
```

Imperative use:

```jsx
import { useCoffeeLoader } from "@aminetoubella/litha-coffee-loader/react";

const loader = useCoffeeLoader({ drink: "espresso" });
<button onClick={() => loader.current?.track(save())}>Save</button>;
```

---

## API

| Method | What it does |
| --- | --- |
| `createCoffeeLoader(options)` / `new CoffeeLoader(options)` | Create an instance. Nothing touches the DOM until it opens. |
| `start(opts?)` | Reset and open. No argument → indeterminate. `{ progress: 0 }` → progress mode. |
| `setProgress(n)` | Switch to progress mode, 0–100. Reaching `readyAt` (100) shows the ready state. |
| `setIndeterminate()` | Switch to the endless loop. |
| `complete()` / `setReady(bool)` | Show (or hide) the ready state. |
| `setMuted(bool)` | Mute or unmute the optional sound, keeping its other settings. |
| `open()` / `close()` | Show / hide with transitions, keeping the current state. |
| `stop()` | Abort: close without the ready state. |
| `track(promise)` | `start()`, then `complete()` on resolve or `close()` on reject. Returns the promise's value. |
| `update(options)` | Change any option at runtime (drink, colours, messages, theme, sound…). |
| `on(event, fn)` | `"open"`, `"ready"`, `"close"`, `"progress"`. Returns an unsubscribe function. |
| `state` / `isOpen` | `{ open, mode, progress, ready, phase, drink }`. |
| `destroy()` | Remove the DOM, timers and listeners. |

**Phases**: `warming` (0–10 % or the first `warmup` ms) → `brewing` → `finishing` (95–99 %, flow stops) → `ready`.

**Stages** (`state.stage`, finer): `warmup` (0–8 %, or the first 80 % of `warmup` ms: the flying beans) → `grinding` (8–10 %, or the last 20 % of warm-up: beans stop, display MOUTURE) → `brewing` → `finishing` → `ready`. `state.grainsFlying` tells whether the beans are animating; the threshold is exported as `GRIND_AT` (0.8 of Préchauffe).

## Options

| Option | Default | Description |
| --- | --- | --- |
| `mode` | `"indeterminate"` | `"indeterminate"` or `"progress"`. |
| `progress` | `0` | Initial progress. |
| `readyAt` | `100` | Progress value that triggers the ready state. |
| `drink` | `"espresso"` | `"espresso"`, `"lungo"` (café long), `"cappuccino"`. |
| `locale` | `"fr"` | `"fr"` or `"en"` built-in copy. |
| `tone` | `"classic"` | `"fun"`: lighthearted coffee × developer copy ("npm install espresso --save…", "Ça marche sur ma machine. À café !"). |
| `messages` | — | Override any text, e.g. `{ ready: "Votre {drink} vous attend !", tips: ["…"] }`. `{drink}` is replaced. Keys: `warming`, `brewing`, `indeterminate`, `preinfusion`, `finishing`, `milk`, `ready`, `button`, `subtitle` (empty by default), `steps`, `tips`, `display`, `drinks`, `notes`. Always rendered as text, never as HTML. |
| `accentColor` | `"#c07a3e"` | Any CSS colour. Text, bar and button colours are adjusted to keep WCAG contrast. |
| `colors` | — | `{ machine, trim, bg, ink, muted }` for brand colours. |
| `theme` | `"auto"` | `"auto"` (follows the OS), `"light"`, `"dark"`. |
| `steam` / `crema` / `beans` | `true` / `true` / `false` | Visual extras. `crema` = golden crema (espresso, lungo) or cocoa dusting (cappuccino). `beans` = beans resting on the counter. |
| `grains` | `true` | Coffee beans fly gently into the machine when loading starts and stop as soon as grinding begins (they freeze and fade; no animation keeps running). Pure CSS, no timers. `false` renders no flying beans at all. Hidden under reduced motion. |
| `steps` | `true` | Préchauffe → Extraction → Prêt indicator. |
| `tips` / `tipInterval` | `true` / `3200` | Rotate short one-line messages while brewing (the same line shows `subtitle` when tips are off). |
| `sound` | `false` | **Off by default.** `true` = a quiet, stage-aware machine sound (boiler hiss → pump and pre-infusion → pour whose resonance rises as the cup fills → sputtering last drops) + a warm three-note chime when ready. Fine-tune with `{ volume: 0–1, brew: boolean, chime: boolean }`. No audio files. |
| `muted` | `false` | Silence the sound without losing its settings (also `setMuted()`). |
| `lighting` | `true` | Warm ambient glow that follows the fill, LED cup light, glass sweep, stage-lamp halos, ready burst. `false` keeps the machine flat. |
| `motion` | `"auto"` | `"auto"` follows `prefers-reduced-motion` live; `"reduce"` forces the calm version. |
| `brand` | `"Litha Espresso · Chartres"` | Small brand line above the machine; `false` hides it. |
| `warmup` | `1600` | Warm-up time (ms) shown in indeterminate mode, grinding included (last 20 %). |
| `autoCloseDelay` | `0` | Close automatically N ms after ready (a countdown bar shows on the button). |
| `closeOnEscape` / `closeOnBackdrop` | `true` | Allowed once the coffee is ready. |
| `container` | `document.body` | Where the overlay is appended. |
| `className` | `""` | Extra class on the overlay. |
| `onOpen` / `onReady` / `onClose` / `onProgress` | — | Callbacks (same as `on()`). |

### Theming with CSS custom properties

Set on `.lcl-overlay` (or via `colors` / `className`): `--lcl-accent`, `--lcl-machine`, `--lcl-trim`, `--lcl-bg`, `--lcl-ink`, `--lcl-muted`, `--lcl-font`.

```css
.my-loader { --lcl-font: "Manrope", system-ui, sans-serif; }
```

## Accessibility

- `role="dialog"`, `aria-modal`, labelled by the heading and described by the line under it (the rotating tips, or `subtitle`, which is empty by default)
- Focus moves into the dialog on open, to the button when ready, and back where it was on close; Tab stays inside
- `role="progressbar"` with `aria-valuenow` in progress mode (omitted in indeterminate mode, as ARIA specifies)
- Phase changes are announced through a polite live region
- Escape and backdrop click close **only once ready**, so users can't dismiss a loading state by accident
- Accent colours are corrected automatically to reach 4.5:1 (text) and 3:1 (bars)
- `prefers-reduced-motion` (followed live, or forced with `motion: "reduce"`): loops, sweeps, sparkles and drips stop; the cup appears upright and in place at once (no glide, lean or sway) and shows a still fill; every transition is removed, so state changes are instant; the glass mark is shown in full; steam and lamps are static
- Windows high-contrast (`forced-colors`) keeps the card outlined and the controls visible
- Sound is off by default and never required to understand the state; the brewing sound plays only while coffee is actually pouring

## Performance

- One `<style>` tag injected once; animations use `transform`, `opacity` and `stroke-dashoffset` only
- Indeterminate mode is pure CSS keyframes: no JavaScript runs per frame
- DOM is created lazily on first `open()` and removed on close; `destroy()` removes its DOM, timers, listeners and sound (the single shared `<style>` tag stays, so other loaders on the page reuse it)
- Sound uses Web Audio synthesis (a few hundred bytes of code), no audio files
- Dark theme and reduced motion are resolved with `matchMedia` (live), so their rules exist only once in the CSS
- The build reports sizes and fails if the all-in-one IIFE exceeds 19 KB gzipped
- Measured in the demo (Chromium): 60 fps, 0 DOM updates per second while the indeterminate loop runs (only a text change when a tip rotates), 0 nodes and 0 timers left after `stop()` or `destroy()`
- Build: ES2020 output, private members mangled, markup whitespace stripped, CSS minified

| Build | gzip |
| --- | --- |
| ESM core (`import … from "@aminetoubella/litha-coffee-loader"`) | 17.2 KB |
| ESM core + custom element | 18.2 KB |
| IIFE `<script>` (core + element, auto-registered) | 18.6 KB |
| React wrapper on top of the core | +0.6 KB |

## Browser support

Evergreen browsers (Chrome, Edge, Firefox, Safari 15.4+). ES2020 output.

---

## Project structure

```
litha-coffee-loader/
├─ package.json          exports ".", "./element", "./element/define", "./react", "./iife"; React = optional peer
├─ build.mjs             esbuild: ESM (+ shared chunk), IIFE, types, size budget, demo
├─ README.md
├─ LICENSE
├─ src/
│  ├─ index.js           public entry (vanilla core)
│  ├─ loader.js          CoffeeLoader class: state, DOM, API, a11y
│  ├─ template.js        card + machine/glass SVG markup
│  ├─ drinks.js          espresso / lungo / cappuccino definitions
│  ├─ messages.js        FR / EN copy, friendly tips
│  ├─ styles.js          all CSS (injected once)
│  ├─ color.js           WCAG contrast helpers for custom colours
│  ├─ sound.js           opt-in Web Audio brewing sound + chime
│  ├─ element.js         <litha-coffee-loader> custom element (Vue, Angular, Svelte, HTML)
│  ├─ element-define.js  side-effect entry that registers the element
│  ├─ iife.js            <script> build entry (auto-registers the element)
│  └─ react.js           thin React wrapper (no JSX)
├─ types/
│  ├─ index.d.ts
│  ├─ element.d.ts
│  └─ react.d.ts
├─ test/
│  ├─ unit/              node:test: messages, contrast, state machine, sound config, SVG, attributes
│  ├─ browser/           Playwright + Chromium: core API & a11y, custom element, React (StrictMode)
│  └─ fixtures/          HTML / JSX pages the browser tests load
├─ demo/
│  └─ index.html         vanilla demo + test bench (loads ../dist IIFE)
└─ dist/                 generated by `npm run build`
   ├─ index.js           ESM core
   ├─ react.js           ESM React wrapper
   ├─ element.js, element-define.js   ESM custom element
   ├─ chunks/…           shared core chunk
   ├─ litha-coffee-loader.iife.js   <script> build → window.LithaCoffeeLoader
   └─ *.d.ts, *.map
```

## Scripts

```bash
npm run build        # dist/ + size report (fails over budget)
npm run build:demo   # also demo-dist/index.html: one self-contained file to host anywhere
npm run test:setup   # once: download Chromium for the browser tests
npm test             # build + unit tests + browser tests
npm publish          # runs npm test first (prepublishOnly)
```

## Demo page

- Live: <https://litha-coffee-loader-three.vercel.app> (Vercel).
- Local: `npm run build`, then serve the repo root (e.g. `npx serve .`) and open `/demo/`.
- Online: `npm run build:demo` produces `demo-dist/index.html` with the library inlined. Drop it on GitHub Pages, Netlify or any static host.
- Vercel: `vercel.json` already sets Build Command `npm run build:demo` and Output Directory `demo-dist`, so importing the repository is enough. Do not publish `demo/` or the repository root as is: `demo/index.html` loads `../dist/litha-coffee-loader.iife.js`, and `dist/` is not committed, so it returns 404.

## Publishing checklist

The package is published as [`@aminetoubella/litha-coffee-loader`](https://www.npmjs.com/package/@aminetoubella/litha-coffee-loader). To release a new version:

1. Two-factor authentication must be enabled on the npm account: npm refuses to publish without it.
2. `npm run test:setup` once, so the browser tests can run (publishing runs the full test suite first).
3. `npm login`
4. `npm version patch` (or `minor` / `major`): a version number can only be published once.
5. `npm publish` (public access is set in `publishConfig`; npm asks for the 2FA code once the tests have passed).
6. Check with `npm view @aminetoubella/litha-coffee-loader version`.

Set `repository`, `bugs` and `homepage` in `package.json` to [github.com/24142-cloud/litha-coffee-loader](https://github.com/24142-cloud/litha-coffee-loader) so the npm page links back to the source.

## Continuous integration and live demo

The live demo runs on Vercel at <https://litha-coffee-loader-three.vercel.app>, built from [GitHub](https://github.com/24142-cloud/litha-coffee-loader) with `vercel.json` (`npm run build:demo` → `demo-dist`). `.github/workflows/ci.yml` builds and runs every test on each push and pull request. As an alternative host, `.github/workflows/pages.yml` builds `demo-dist/index.html` and deploys it to GitHub Pages: in the repository, enable *Settings → Pages → Source: GitHub Actions*, then push to `main`. The submission checklist and the 60-second video script are in [SUBMISSION.md](SUBMISSION.md).

## Sources

The rotating messages and the demo only use facts Litha Espresso or the press have published:

- Official site, [litha-espresso.fr](https://www.litha-espresso.fr/): quality, CSR and local service; blends co-created with Vincent Ballot (MOF roaster); a pellet roaster cutting roasting CO₂ by over 70 % (Litha's own figure); first Colombian beans shipped by sailing cargo ship.
- [Slow artisanal roasting, 15 to 20 minutes](https://www.toute-la-franchise.com/news-litha-espresso-l-art-de-la-torrefaction-artisanale-au-service-de-l-excellence)
- [Coffee delivered by sail and roasted with pellets](https://www.lejournaldesentreprises.com/article/litha-espresso-developpe-ses-ventes-de-cafe-livre-par-voilier-et-chauffe-aux-pellets-2130005)
- [Producers paid above market prices, per Litha](https://www.toute-la-franchise.com/news-561156-litha-espresso-devoile-trois-nouveaux-cafes-d-exception-savoureux-et-eco-responsables.html)
- [Recyclable or home-compostable pods and packaging, per Litha](https://www.toute-la-franchise.com/news-litha-espresso-reponse-concrete-aux-enjeux-rse-des-entreprises)
- [Local concessionnaire, prevention-oriented maintenance](https://www.observatoiredelafranchise.fr/indiscretions-actualite/LITHA-ESPRESSO-litha-espresso-limiter-les-couts-caches-du-cafe-en-entreprise-82237.htm)
- [Litha's Chartres concessionnaire](https://lexpress-franchise.com/franchise/litha-espresso/actualites/litha-espresso-le-retour-dexperience-des-concessionnaires/)

The copper, walnut and sage palette is inspired by this story; Litha's official colour codes could not be retrieved, so set them with `colors` and `accentColor`.

## License

MIT © ZeroEntropy