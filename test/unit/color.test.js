import { test } from "node:test";
import assert from "node:assert/strict";
import { accentTokens, contrast, toRgb, LIGHT_CARD, DARK_CARD, DISPLAY_BG } from "../../src/color.js";

const COLORS = ["#c07a3e", "#f3d98b", "#ffffff", "#000000", "#777777", "#3a5bd9", "#7fa06a", "#c2414b", "#ff0", "rgb(250, 240, 200)", "#00ff88"];

test("parses hex (3/6 digits) and rgb()", () => {
  assert.deepEqual(toRgb("#fa0"), [255, 170, 0]);
  assert.deepEqual(toRgb("#C07A3E"), [192, 122, 62]);
  assert.deepEqual(toRgb("rgb(1, 2, 3)"), [1, 2, 3]);
  assert.equal(toRgb("not-a-colour"), null); // no DOM in Node: unknown names → null → fallback
});

for (const c of COLORS) {
  test(`accent ${c} keeps WCAG contrast everywhere it is used`, () => {
    const t = accentTokens(c);
    const v = t.vars;
    assert.ok(contrast(toRgb(v["--lcl-btn"]), toRgb(v["--lcl-on-btn"])) >= 4.5, "button label");
    assert.ok(contrast(toRgb(v["--lcl-ai-l"]), LIGHT_CARD) >= 4.5, "accent text, light card");
    assert.ok(contrast(toRgb(v["--lcl-ai-d"]), DARK_CARD) >= 4.5, "accent text, dark card");
    assert.ok(contrast(toRgb(v["--lcl-au-l"]), LIGHT_CARD) >= 3, "accent UI, light card");
    assert.ok(contrast(toRgb(v["--lcl-au-d"]), DARK_CARD) >= 3, "accent UI, dark card");
    assert.ok(contrast(toRgb(t.displayInk), DISPLAY_BG) >= 4.5, "machine display");
  });
}

test("unknown colour falls back to the Litha copper", () => {
  assert.equal(accentTokens("nope").accent, "#c07a3e");
});
