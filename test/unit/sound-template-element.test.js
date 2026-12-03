import { test } from "node:test";
import assert from "node:assert/strict";
import { soundConfig } from "../../src/sound.js";
import { artMarkup, cardMarkup, topPath } from "../../src/template.js";
import { DRINKS, DRINK_IDS } from "../../src/drinks.js";
import { parseBool, readAttributeOptions } from "../../src/element.js";
import { DEFAULTS } from "../../src/loader.js";

test("sound is strictly opt-in", () => {
  assert.deepEqual(soundConfig(false), { chime: false, brew: false, volume: 0 });
  assert.deepEqual(soundConfig(undefined), { chime: false, brew: false, volume: 0 });
  assert.deepEqual(soundConfig(true), { chime: true, brew: true, volume: 0.12 });
  assert.deepEqual(soundConfig({ brew: false, volume: 5 }), { chime: true, brew: false, volume: 1 });
});

test("every drink × option combination renders clean SVG", () => {
  for (const id of DRINK_IDS) {
    for (const steam of [true, false])
      for (const crema of [true, false])
        for (const beans of [true, false]) {
          const svg = artMarkup("p1", DRINKS[id], { steam, crema, beans });
          assert.ok(!/undefined|NaN/.test(svg), `${id} ${steam}/${crema}/${beans}`);
          assert.equal(svg.includes("lcl-steam"), steam);
          assert.equal(svg.includes("lcl-bean"), beans);
          assert.ok(svg.includes('id="p1-glass"'));
        }
  }
});

test("crema / foam gets thicker as the cup fills", () => {
  const bottom = (d) => Number(/V([\d.]+)/.exec(d)[1]);
  for (const id of DRINK_IDS) assert.ok(bottom(topPath(DRINKS[id], 1)) > bottom(topPath(DRINKS[id], 0)));
});

test("card markup wires the dialog to its heading and subtitle", () => {
  const html = cardMarkup("p9");
  assert.ok(html.includes('aria-labelledby="p9-t"') && html.includes('id="p9-t"'));
  assert.ok(html.includes('aria-describedby="p9-s"') && html.includes('id="p9-s"'));
  assert.ok(html.includes('role="progressbar"') && html.includes('aria-live="polite"'));
});

test("custom element attribute parsing", () => {
  assert.equal(parseBool(null), false);
  assert.equal(parseBool(""), true);
  assert.equal(parseBool("false"), false);
  assert.equal(parseBool("true"), true);
  const attrs = { steam: "false", beans: "", "accent-color": "#c2414b", "auto-close-delay": "3000", warmup: "oops", tone: "fun" };
  const el = { hasAttribute: (a) => a in attrs, getAttribute: (a) => (a in attrs ? attrs[a] : null) };
  const o = readAttributeOptions(el);
  assert.equal(o.steam, false);
  assert.equal(o.beans, true);
  assert.equal(o.crema, DEFAULTS.crema);
  assert.equal(o.accentColor, "#c2414b");
  assert.equal(o.autoCloseDelay, 3000);
  assert.equal(o.warmup, DEFAULTS.warmup, "invalid numbers fall back to defaults");
  assert.equal(o.tone, "fun");
  assert.equal(o.sound, false);
});

test("progress meter markup: bar, decorative mini cup and percentage readout", () => {
  const html = cardMarkup("u1");
  assert.match(html, /class="lcl-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100"/);
  assert.match(html, /<div class="lcl-track"><div class="lcl-fill"><\/div><\/div>/);
  assert.match(html, /class="lcl-walker"><svg[^>]*aria-hidden="true"/);
  assert.match(html, /style="fill:var\(--lcl-sc\)"/, "mini cup uses the drink's own coffee colour");
  assert.match(html, /<span class="lcl-pct"><\/span>/);
});

test("flying beans markup follows the grains option", () => {
  const cfg = DRINKS.espresso;
  const on = artMarkup("g1", cfg, { steam: true, crema: true, grains: true });
  const off = artMarkup("g1", cfg, { steam: true, crema: true, grains: false });
  assert.equal((on.match(/<g style="--dx:/g) || []).length, 6, "six beans");
  assert.ok(on.includes('class="lcl-fly"'));
  assert.ok(!off.includes("lcl-fly"), "grains: false renders no flying beans at all");
  const el = { hasAttribute: (a) => a === "grains", getAttribute: (a) => (a === "grains" ? "false" : null) };
  assert.equal(readAttributeOptions(el).grains, false);
});

test("cup sits in an entrance wrapper clipped to the brewing area", () => {
  const svg = artMarkup("c1", DRINKS.lungo, { steam: true, crema: true });
  assert.match(svg, /<clipPath id="c1-cav"><rect x="38" y="90" width="144" height="132" rx="14"\/><\/clipPath>/);
  assert.match(svg, /<g clip-path="url\(#c1-cav\)"><g class="lcl-enter"><g class="lcl-cup">/);
  const open = (svg.match(/<g[\s>]/g) || []).length;
  const close = (svg.match(/<\/g>/g) || []).length;
  assert.equal(open, close, "groups stay balanced");
});

test("entrance CSS: subtle lean, settles at 0deg, disabled under reduced motion", async () => {
  const { CSS } = await import("../../src/styles.js");
  const kf = /@keyframes lcl-arrive\{([^@]*)\}\}/.exec(CSS)[1];
  const angles = [...kf.matchAll(/rotate\((-?[\d.]+)deg\)/g)].map((m) => +m[1]);
  assert.ok(angles.length >= 2 && Math.max(...angles.map(Math.abs)) <= 8, "subtle tilt");
  assert.match(`${kf}}`, /100%\{transform:none\}$/, "ends perfectly upright");
  assert.match(CSS, /\.is-warming \.lcl-enter\{animation:none;opacity:0\}/, "hidden, motionless, during warm-up");
  assert.match(CSS, /\.lcl-rm :is\([^)]*\.lcl-enter[^)]*\)[^{]*\{animation:none!important\}/, "no entrance motion under reduced motion");
});
