import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveMessages, MESSAGES, FUN_MESSAGES } from "../../src/messages.js";

const NB = " ";

test("French is the default and {drink} is filled in", () => {
  const m = resolveMessages("xx", null, "lungo");
  assert.equal(m.brewing, "Votre café long coule…");
  assert.ok(m.ready.includes("café long est prêt"));
  assert.ok(!JSON.stringify(m).includes("{drink}"));
});

test("French copy uses a non-breaking space before ! and :", () => {
  for (const tone of ["classic", "fun"]) {
    const m = resolveMessages("fr", null, "espresso", tone);
    for (const s of [m.ready, m.subtitle, m.preinfusion, m.finishing, ...m.tips]) {
      assert.ok(!/ [!:?]/.test(s), `breaking space before punctuation in "${s}"`);
    }
  }
  assert.ok(resolveMessages("fr", null, "espresso").ready.endsWith("."), "calm default ends with a full stop");
  assert.ok(resolveMessages("fr", null, "espresso", "fun").ready.endsWith(`${NB}!`), "fun tone keeps French spacing before !");
});

test("English locale", () => {
  const m = resolveMessages("en", null, "cappuccino");
  assert.equal(m.ready, "Your cappuccino is ready.");
  assert.deepEqual(m.steps, ["Warm-up", "Extraction", "Ready"]);
});

test('tone "fun" swaps in the developer jokes, in both languages', () => {
  for (const locale of ["fr", "en"]) {
    const m = resolveMessages(locale, null, "espresso", "fun");
    assert.deepEqual(m.tips, FUN_MESSAGES[locale].tips);
    assert.equal(m.button, FUN_MESSAGES[locale].button);
    assert.ok(m.tips.length >= 10);
    // keys the fun tone does not define fall back to the classic copy
    assert.deepEqual(m.steps, MESSAGES[locale].steps);
    assert.equal(m.display.ready, MESSAGES[locale].display.ready);
  }
});

test("user overrides win over presets and tone", () => {
  const m = resolveMessages("fr", { ready: "Servi : {drink}", tips: ["a {drink}"], display: { ready: "OK" } }, "espresso", "fun");
  assert.equal(m.ready, "Servi : espresso");
  assert.deepEqual(m.tips, ["a espresso"]);
  assert.equal(m.display.ready, "OK");
  assert.equal(m.display.brewing, FUN_MESSAGES.fr.display.brewing);
});

test("invalid steps disable the step indicator", () => {
  assert.equal(resolveMessages("fr", { steps: ["only", "two"] }, "espresso").steps, null);
});

test("every locale × tone has stage headings for pre-infusion and last drops", () => {
  for (const locale of ["fr", "en"])
    for (const tone of ["classic", "fun"]) {
      const m = resolveMessages(locale, null, "espresso", tone);
      assert.ok(m.preinfusion.length > 5 && m.finishing.length > 5, `${locale}/${tone}`);
    }
});

test("classic tips tell the Litha story (verified facts)", () => {
  const fr = resolveMessages("fr", null, "espresso").tips.join(" ");
  for (const k of ["voilier-cargo", "granulés de bois", "15 à 20 minutes", "MOF", "compostables"]) {
    assert.ok(fr.includes(k), k);
  }
  assert.ok(!/biosourc/i.test(fr), "no unverified claims");
});

test("default copy is calm: plain ready line, 'Fermer' / 'Close', no tagline", () => {
  const fr = resolveMessages("fr", null, "espresso");
  const en = resolveMessages("en", null, "lungo");
  assert.equal(fr.ready, "Votre espresso est prêt.");
  assert.equal(fr.button, "Fermer");
  assert.equal(fr.subtitle, "");
  assert.equal(en.ready, "Your lungo is ready.");
  assert.equal(en.button, "Close");
  assert.equal(en.subtitle, "");
  assert.equal(resolveMessages("fr", { subtitle: "Bonne pause" }, "espresso").subtitle, "Bonne pause", "a tagline can still be set");
});

test("brand claims are attributed: selon Litha / per Litha", () => {
  const fr = resolveMessages("fr", null, "espresso").tips;
  const en = resolveMessages("en", null, "espresso").tips;
  for (const k of ["CO₂", "rémunérés", "compostables"]) {
    const t = fr.find((x) => x.includes(k));
    assert.ok(t && t.endsWith("selon Litha."), `FR: ${t}`);
  }
  for (const k of ["CO₂", "farmers", "compostable"]) {
    const t = en.find((x) => x.includes(k));
    assert.ok(t && t.endsWith("per Litha."), `EN: ${t}`);
  }
});

test('tone "fun" stays opt-in: playful copy only when asked for', () => {
  assert.equal(resolveMessages("fr", null, "espresso").button, "Fermer");
  assert.equal(resolveMessages("fr", null, "espresso", "fun").button, "Merger dans ma tasse");
});

test("built-in copy is short: one-line headings and tips", () => {
  for (const l of ["fr", "en"]) for (const tone of ["classic", "fun"]) for (const d of ["espresso", "lungo", "cappuccino"]) {
    const m = resolveMessages(l, null, d, tone);
    for (const k of ["warming", "brewing", "indeterminate", "preinfusion", "finishing", "milk", "ready"]) {
      assert.ok(m[k].length <= 34, `${l}/${tone}/${k}: "${m[k]}" (${m[k].length})`);
    }
    for (const t of m.tips) assert.ok(t.length <= 50, `${l}/${tone} tip: "${t}" (${t.length})`);
    assert.equal(m.subtitle, "", "no tagline by default");
  }
});
