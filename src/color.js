/**
 * Tiny colour helpers so any accent colour stays readable (WCAG 2.x contrast).
 * Accepts hex, rgb()/rgba(), and — in the browser — any CSS colour name.
 */

export const LIGHT_CARD = [251, 247, 242];
export const DARK_CARD = [29, 24, 20];
export const DISPLAY_BG = [15, 13, 12];
const WHITE = [255, 255, 255];
const DARK_INK = [20, 12, 7];
const FALLBACK = [192, 122, 62];

const cache = new Map();
let ctx;

export function toRgb(color) {
  const s = String(color ?? "").trim();
  if (cache.has(s)) return cache.get(s);
  let out = null;
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(s);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    out = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  } else if ((m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s))) {
    out = [m[1], m[2], m[3]].map((v) => Math.min(255, Math.round(+v)));
  } else if (s && typeof document !== "undefined") {
    // Let the browser resolve named / hsl / other colours.
    ctx = ctx || document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#010203";
      ctx.fillStyle = s;
      const v = ctx.fillStyle;
      if (v !== "#010203") out = toRgb(v);
    }
  }
  cache.set(s, out);
  return out;
}

const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const luminance = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export function contrast(a, b) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const hex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

/** Nudge `rgb` toward black or white until it reaches `min` contrast on `bg`. */
export function readableOn(rgb, bg, min = 4.5) {
  const target = luminance(bg) > 0.4 ? [0, 0, 0] : WHITE;
  for (let i = 0; i <= 20; i++) {
    const c = mix(rgb, target, i / 20);
    if (contrast(c, bg) >= min) return hex(c);
  }
  return hex(target);
}

/** Button fill + label colour with at least 4.5:1 contrast. */
function buttonPair(rgb) {
  const cw = contrast(rgb, WHITE);
  const cd = contrast(rgb, DARK_INK);
  if (Math.max(cw, cd) >= 4.5) return [hex(rgb), cd >= cw ? hex(DARK_INK) : "#ffffff"];
  return [readableOn(rgb, WHITE, 4.5), "#ffffff"];
}

/** CSS custom properties derived from one accent colour. */
export function accentTokens(color) {
  const rgb = toRgb(color) || FALLBACK;
  const [btn, onBtn] = buttonPair(rgb);
  return {
    vars: {
      "--lcl-accent": hex(rgb),
      "--lcl-btn": btn,
      "--lcl-on-btn": onBtn,
      "--lcl-ai-l": readableOn(rgb, LIGHT_CARD, 4.5), // accent text on light card
      "--lcl-ai-d": readableOn(rgb, DARK_CARD, 4.5), // accent text on dark card
      "--lcl-au-l": readableOn(rgb, LIGHT_CARD, 3), // accent UI (bars, dots) on light card
      "--lcl-au-d": readableOn(rgb, DARK_CARD, 3),
    },
    accent: hex(rgb),
    displayInk: readableOn(rgb, DISPLAY_BG, 4.5),
  };
}
