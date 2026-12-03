# Submission checklist: Nuit de l'Info 2026, Litha Espresso Chartres

Deliverables the brief asks for, and what is left to do by hand.

| Deliverable | State in this repository | Still to do |
| --- | --- | --- |
| Public Git repository | Source, tests, docs, `.gitignore` (excludes `node_modules`, `dist`, `demo-dist`), CI workflow | Create the public GitHub repository and push |
| npm package | `package.json` ready (`exports`, `types`, `files`, `publishConfig`), `npm pack --dry-run` gives 22 files | `npm publish`, then add the npm link here and in the README |
| Live online demo | `npm run build:demo` gives one self-contained `demo-dist/index.html`; `pages.yml` deploys it | Enable GitHub Pages (Source: GitHub Actions), push to `main`, paste the URL here |
| README | Install, quick start, Vue / Angular / React, API, options, accessibility, performance, sources | Add the final repository, npm and demo links |
| Video (≤ 60 s) | Script below | Record and upload |

Links to fill in before submitting:

- Repository: …
- npm: …
- Live demo: …
- Video: …

## Before recording

- [ ] `npm test` passes (build + unit + browser tests)
- [ ] Demo opened on a real phone, portrait and landscape
- [ ] Sound checked once on real speakers (off by default; enable it in the panel)
- [ ] Reduced motion checked (OS setting, or "Mouvement réduit (forcer)" in the panel)

## Video script (55 s)

| Time | On screen | Voice-over |
| --- | --- | --- |
| 0–6 s | Demo hero, slogan | « Litha Coffee Loading : faites couler le café, pas les performances. » |
| 6–16 s | « 0 → 100 % », drag the slider: warm-up, the empty cup arrives, fills, the mark appears, Prêt in green; the little cup walks along the bar | « Une vraie progression de 0 à 100 % : préchauffe, la tasse arrive vide, l'extraction, puis Prêt. » |
| 16–24 s | « Indéterminé » (beans fly in, stop at MOUTURE), then switch Espresso → Café long → Cappuccino (milk stage) | « Un mode indéterminé, et trois boissons bien distinctes. » |
| 24–32 s | Fun (dev) tone, English, accent and machine colours, custom message | « Messages Litha ou humoristiques, FR/EN, couleurs et textes personnalisables. » |
| 32–38 s | Tick « Activer le son », then Muet; tick « Mouvement réduit » | « Son facultatif, coupé par défaut. Respect de prefers-reduced-motion. » |
| 38–48 s | Code cards: `createCoffeeLoader`, `<litha-coffee-loader>` in Vue/Angular, React wrapper | « Un composant JavaScript sans framework, avec Web Component pour Vue et Angular, et un wrapper React. » |
| 48–55 s | « Pas les performances » panel (0 mise à jour DOM/s en boucle indéterminée, 0 nœud après stop()), terminal with `npm test` passing | « 19 Ko gzip, zéro dépendance, testé automatiquement. » |
