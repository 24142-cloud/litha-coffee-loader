/**
 * Markup builders. Only trusted, internal values go into these strings:
 * user text (messages) is always set later with textContent, user colours via CSS custom properties.
 */
import { BASE_Y } from "./drinks.js";

/** Wavy top layer (crema or milk foam), thicker as the cup fills. */
export function topPath(cfg, fill) {
  const h = cfg.top.min + fill * (cfg.top.max - cfg.top.min);
  const y = BASE_Y + 0.4;
  return `M60 ${y} q5 -1.5 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 V${(BASE_Y + h).toFixed(2)} H60 Z`;
}

const stops = (list, opacities) =>
  list.map((c, i) => `<stop offset="${i / (list.length - 1)}" stop-color="${c}"${opacities ? ` stop-opacity="${opacities[i]}"` : ""}/>`).join("");

const bean = (x, y, r) =>
  `<g transform="translate(${x} ${y}) rotate(${r})"><g class="lcl-bean"><ellipse rx="4.4" ry="3" fill="#4a2a17"/><path d="M-3.4 .3C-1 -1.4 1 1.4 3.4 -.3" stroke="#22120a" stroke-width=".8" fill="none" stroke-linecap="round"/></g></g>`;

const flow = (d) =>
  `<path class="lcl-stream" d="${d}"/><path class="lcl-flow" d="${d}" stroke="#d09a62" stroke-opacity=".75" stroke-width="1" stroke-dasharray="4 10"/>`;

// stage lamp: dim body + two halo discs that light up per phase (CSS)
const lamp = (y, k, paint) =>
  `<g class="lcl-lamp lcl-${k}" ${paint}><circle class="lcl-halo" cx="164" cy="${y}" r="6.8" fill-opacity=".2"/><circle class="lcl-halo" cx="164" cy="${y}" r="4.4" fill-opacity=".35"/><circle cx="164" cy="${y}" r="2.5"/><circle cx="163.3" cy="${y - 0.8}" r=".7" fill="#fff" fill-opacity=".7"/></g>`;

// four-point sparkle for the "ready" moment
const spark = (x, y, s) => {
  const t = s * 0.28;
  return `<path class="lcl-spark" d="M${x} ${y - s}L${x + t} ${y - t} ${x + s} ${y} ${x + t} ${y + t} ${x} ${y + s} ${x - t} ${y + t} ${x - s} ${y} ${x - t} ${y - t}Z"/>`;
};

// demitasse cup resting upside down on the cup-warmer
const warmerCup = (x) =>
  `<path d="M${x} 14h13l-2-7q-.3-1.2-1.4-1.2h-6.2q-1.1 0-1.4 1.2z" fill="#efe5d6" stroke="#a8927a" stroke-width=".6"/><path d="M${x + 1.6} 12.4h9.8" stroke="#c9b8a1" stroke-width=".8"/>`;

const shine = (d, w, a) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${a}" stroke-width="${w}" stroke-linecap="round"/>`;

/** The machine + glass SVG for one drink and set of visual options. */
export function artMarkup(p, cfg, o) {
  const u = (s) => `url(#${p}-${s})`;
  const [rx, ry, rr] = cfg.rim;
  const showTop = o.crema || cfg.top.foam;
  const steam = o.steam
    ? `<g class="lcl-steam" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.8" stroke-linecap="round">${[-9, 0, 9]
        .map((dx) => `<path d="M${110 + dx} ${cfg.steamY - (dx ? 0 : 2)}c-3.5 -4.5 3.5 -7.5 0 -12c-3.5 -4.5 3.5 -7.5 0 -12"/>`)
        .join("")}</g>`
    : "";
  const specks =
    o.crema && cfg.specks
      ? `<g fill="${cfg.specks.color}" opacity=".55">${cfg.specks.xs
          .map((x, i) => `<circle cx="${x}" cy="${BASE_Y + 1.5 + (i % 3) * 0.6}" r="${i % 2 ? 0.55 : 0.75}"/>`)
          .join("")}</g>`
      : "";
  const wood = (x) => `<rect x="${x}" y="14" width="12" height="222" fill="${u("walnut")}"/>`;
  const trimRect = (x, y, w, h, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:var(--lcl-trim)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${u("shine")}"/>`;

  return `<svg class="lcl-art" viewBox="8 -4 204 252" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="${p}-shade" x1="0" x2="1">${stops(["#000", "#fff", "#000"], [0.3, 0.06, 0.36])}</linearGradient>
<linearGradient id="${p}-sheen" x1="0" x2="0" y1="0" y2="1">${stops(["#fff", "#fff"], [0.1, 0])}</linearGradient>
<linearGradient id="${p}-shine" x1="0" x2="1">${stops(["#000", "#fff", "#000"], [0.25, 0.4, 0.28])}</linearGradient>
<linearGradient id="${p}-steel" x1="0" x2="1">${stops(["#8f8a85", "#f3f0eb", "#7f7a75"])}</linearGradient>
<linearGradient id="${p}-walnut" x1="0" x2="1">${stops(["#4d3121", "#7a5236", "#3e2719"])}</linearGradient>
<linearGradient id="${p}-cavity" x1="0" x2="0" y1="0" y2="1">${stops(["#0a0807", "#1f1915"])}</linearGradient>
<linearGradient id="${p}-beam" x1="0" x2="0" y1="0" y2="1">${stops(["#ffe4bb", "#ffe4bb"], [0.22, 0])}</linearGradient>
<linearGradient id="${p}-sweep" x1="0" x2="1">${stops(["#fff", "#fff", "#fff"], [0, 0.55, 0])}</linearGradient>
<linearGradient id="${p}-coffee" x1="0" x2="0" y1="0" y2="1">${stops(cfg.body)}</linearGradient>
<linearGradient id="${p}-top" x1="0" x2="0" y1="0" y2="1">${stops(cfg.top.colors)}</linearGradient>
<linearGradient id="${p}-depth" x1="0" x2="1"><stop offset="0" stop-opacity=".42"/><stop offset=".28" stop-opacity="0"/><stop offset=".7" stop-opacity="0"/><stop offset="1" stop-opacity=".48"/></linearGradient>
<radialGradient id="${p}-glow"><stop offset="0" style="stop-color:var(--lcl-accent)"/><stop offset="1" style="stop-color:var(--lcl-accent)" stop-opacity="0"/></radialGradient>
<radialGradient id="${p}-warm"><stop offset="0" stop-color="#e09a55"/><stop offset=".55" stop-color="#c47a3c" stop-opacity=".45"/><stop offset="1" stop-color="#c47a3c" stop-opacity="0"/></radialGradient>
<clipPath id="${p}-glass"><path d="${cfg.inner}"/></clipPath>
<clipPath id="${p}-outer"><path d="${cfg.outer}Z"/></clipPath>
<clipPath id="${p}-pour"><rect x="60" y="118" width="100" height="79"/></clipPath>
<clipPath id="${p}-body"><rect x="22" y="14" width="176" height="222" rx="20"/></clipPath>
<clipPath id="${p}-cav"><rect x="38" y="90" width="144" height="132" rx="14"/></clipPath>
</defs>
<ellipse cx="110" cy="241" rx="96" ry="5" fill="#000" opacity=".22"/>
${warmerCup(42)}${warmerCup(60)}
<rect x="30" y="1" width="160" height="2.4" rx="1.2" fill="${u("steel")}"/><rect x="32" y="2" width="2" height="12" fill="#8d8882"/><rect x="186" y="2" width="2" height="12" fill="#8d8882"/>
${o.grains ? `<g class="lcl-fly">${[[30, 3, 0], [64, -2, 0.3], [178, 1, 0.15], [150, -3, 0.5], [92, 0, 0.7], [196, 8, 0.85]]
  .map(([x, y, d]) => `<g style="--dx:${110 - x}px;--dy:${16 - y}px;animation-delay:${d}s"><ellipse cx="${x}" cy="${y}" rx="2.7" ry="1.8" fill="#5a3320" stroke="#2a150a" stroke-width=".4"/></g>`)
  .join("")}</g>` : ""}
<rect x="22" y="14" width="176" height="222" rx="20" style="fill:var(--lcl-machine)"/>
<g clip-path="${u("body")}">${wood(22)}${wood(186)}
<path d="M26 16C28 80 24 150 27 236M30 16C31 90 29 170 31 236M190 16C192 90 189 160 191 236M194 16C193 80 196 150 194 236" stroke="#1e1008" stroke-opacity=".4" stroke-width=".6" fill="none"/>
<rect x="34" y="14" width="1.2" height="222" style="fill:var(--lcl-trim)"/><rect x="184.8" y="14" width="1.2" height="222" style="fill:var(--lcl-trim)"/></g>
<rect x="22" y="14" width="176" height="222" rx="20" fill="${u("shade")}"/>
<rect x="22" y="14" width="176" height="222" rx="20" fill="${u("sheen")}"/>
<rect x="40" y="24" width="140" height="44" rx="11" fill="#000" fill-opacity=".3" stroke="#fff" stroke-opacity=".06"/>
<rect x="47" y="31" width="66" height="30" rx="6" fill="#0c0a09"/>
<path d="M49 33h30l-8 26h-22z" fill="#fff" opacity=".04"/>
<text class="lcl-display" x="80" y="47.5" text-anchor="middle" style="fill:var(--lcl-display-ink)"></text>
<text class="lcl-display2" x="80" y="56" text-anchor="middle" style="fill:var(--lcl-display-ink)"></text>
<circle cx="138" cy="46" r="14.5" style="fill:var(--lcl-trim)"/><circle cx="138" cy="46" r="14.5" fill="${u("shine")}"/>
<circle cx="138" cy="46" r="12.3" fill="#f3ebdf"/>
<path d="M131.28 52.72A9.5 9.5 0 1 1 144.72 52.72" fill="none" stroke="#3b2a1f" stroke-width="2.4" stroke-dasharray=".7 3.73"/>
<path d="M139.49 36.62A9.5 9.5 0 0 1 144.72 39.28" fill="none" style="stroke:var(--lcl-accent)" stroke-width="2.4"/>
<g class="lcl-needle" style="transform-origin:138px 46px"><g class="lcl-jitter" style="transform-origin:138px 46px"><path d="M138 47.6V37.2" stroke="#a23d1f" stroke-width="1.4" stroke-linecap="round"/></g></g>
<circle cx="138" cy="46" r="1.9" style="fill:var(--lcl-trim)"/>
<path d="M129 40a11 11 0 0 1 8-5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/>
${lamp(35, "l1", 'fill="#ffb54a"')}${lamp(46, "l2", 'style="fill:var(--lcl-accent)"')}${lamp(57, "l3", 'fill="#9fd08a"')}
${trimRect(80, 74, 60, 11, 5.5)}
<path d="M87 82.6c0-3.4 2.7-5 6-5c0 3.4-2.4 5-6 5z" fill="#2a1a10"/>
<text class="lcl-brand" x="114" y="81.9" text-anchor="middle" fill="#2a1a10">LITHA</text>
<rect x="38" y="90" width="144" height="132" rx="14" fill="${u("cavity")}"/>
<ellipse class="lcl-ambient" cx="110" cy="178" rx="70" ry="50" fill="${u("warm")}"/>
<path class="lcl-beam" d="M84 92H136L162 206H58Z" fill="${u("beam")}"/>
<rect x="46" y="206" width="128" height="8" rx="3" fill="${u("steel")}"/>
<path d="M52 210H168" stroke="#4a4541" stroke-width="2.6" stroke-dasharray="2 4"/>
<rect x="44" y="213.5" width="132" height="5" rx="2" fill="#141110"/>
<ellipse class="lcl-pool" cx="110" cy="206.3" rx="${rr - 2}" ry="1.4" fill="#ffe6c2" opacity=".22"/>
<ellipse class="lcl-heat" cx="110" cy="100" rx="32" ry="9" fill="${u("glow")}"/>
${steam}
<circle cx="50" cy="94" r="3.6" fill="${u("steel")}"/>
<path d="M50 96v5q0 4 3 7l5.5 42" fill="none" stroke="#a9a49e" stroke-width="3.2" stroke-linecap="round"/>
<path d="M49.3 97v4q0 4 3 7l5.4 41" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/>
${cfg.top.foam ? `<g class="lcl-puff" fill="#fff"><circle cx="58.6" cy="153" r="2.4"/><circle cx="60.4" cy="151" r="1.7"/></g>` : ""}
<path d="M84 90h52v4.5q0 3.5-3.5 4.5h-45q-3.5-1-3.5-4.5z" fill="${u("steel")}"/>
${trimRect(88, 98, 44, 3, 1.5)}
<g class="lcl-pf"><path d="M84 101H136L131 111Q130 113 128 113H92Q90 113 89 111Z" fill="${u("steel")}"/>
${trimRect(134, 103.5, 5, 6, 1)}
<rect x="138" y="102.5" width="40" height="8" rx="4" fill="${u("walnut")}"/>
<path d="M142 105.5h32" stroke="#1e1008" stroke-opacity=".4" stroke-width=".6"/>
<rect x="105" y="113" width="10" height="3" rx="1" fill="#9a958f"/>
<rect x="103.5" y="115.5" width="3" height="5" rx="1" fill="#8a857f"/><rect x="113.5" y="115.5" width="3" height="5" rx="1" fill="#8a857f"/></g>
<g clip-path="${u("pour")}">
<g class="lcl-pour"><g class="lcl-pour-in" fill="none" stroke-linecap="round">${flow("M105 120C105.5 140 108 160 108.6 197")}${flow("M115 120C114.5 140 112 160 111.4 197")}</g></g>
<circle class="lcl-drip" cx="105" cy="122" r="1.4" fill="#4a2716"/><circle class="lcl-drip" cx="115" cy="122" r="1.4" fill="#4a2716"/>
</g>
<g clip-path="${u("cav")}"><g class="lcl-enter"><g class="lcl-cup">
${cfg.top.foam ? `<ellipse cx="110" cy="206.4" rx="46" ry="3.4" fill="#efe5d6"/><ellipse cx="110" cy="205.6" rx="30" ry="1.6" fill="#d9cbb7"/>` : ""}
<g clip-path="${u("glass")}">
<g class="lcl-liquid">
<rect x="60" y="${BASE_Y}" width="100" height="62" fill="${u("coffee")}"/>
${showTop ? `<g class="lcl-sway"><path class="lcl-top" fill="${u("top")}" d=""/>${specks}<ellipse cx="${rx - 8}" cy="${BASE_Y + 0.9}" rx="${rr * 0.35}" ry=".9" fill="#fff" opacity=".35"/></g>` : ""}
<ellipse class="lcl-ripple" cx="110" cy="${BASE_Y + 0.6}" rx="8" ry="1.4" fill="none" stroke="#f6dcae" stroke-width=".8"/>
<ellipse class="lcl-ripple" cx="110" cy="${BASE_Y + 0.6}" rx="8" ry="1.4" fill="none" stroke="#f6dcae" stroke-width=".8"/>
</g>
<rect x="70" y="120" width="80" height="80" fill="${u("depth")}"/>
</g>
${cfg.top.foam ? `<path class="lcl-dome" d="M${rx - rr + 3} ${ry + 2}Q${rx} ${ry - 14} ${rx + rr - 3} ${ry + 2}Z" fill="${u("top")}"/><g class="lcl-dome" fill="${cfg.specks.color}" opacity=".6"><circle cx="104" cy="${ry - 3}" r=".8"/><circle cx="112" cy="${ry - 5}" r=".7"/><circle cx="118" cy="${ry - 2}" r=".8"/></g>` : ""}
<path class="lcl-wall" d="${cfg.outer}Z${cfg.inner}" fill-rule="evenodd" fill="#fff" fill-opacity=".12"/>
<path class="lcl-glass" d="${cfg.outer}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linejoin="round"/>
<path d="${cfg.inner}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".7"/>
<path d="${cfg.base}" fill="#fff" fill-opacity=".2"/>
<path d="M${rx - rr * 0.55} ${BASE_Y - 1.2}H${rx + rr * 0.55}" stroke="#fff" stroke-opacity=".35" stroke-width=".6" stroke-linecap="round"/>
<g class="lcl-mark" fill="#fff"><path d="M${rx - 3.4} ${ry + cfg.mark}c0-4.2 3.1-6.3 6.8-6.3c0 4.2-2.8 6.3-6.8 6.3z" fill-opacity=".85"/><path d="M${rx - 2.6} ${ry + cfg.mark - 0.8}l4.8-4.1" stroke="#2a1a10" stroke-opacity=".55" stroke-width=".5" stroke-linecap="round"/><text class="lcl-mark-t" x="${rx}" y="${ry + cfg.mark + 6.6}" text-anchor="middle"></text></g>
${shine(cfg.shine[0], 2.4, 0.42)}${shine(cfg.shine[1], 1.6, 0.2)}
<g clip-path="${u("outer")}"><path class="lcl-sweep" d="M60 120h12l-9 90h-12z" fill="${u("sweep")}"/></g>
<ellipse cx="${rx}" cy="${ry}" rx="${rr}" ry="1.8" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
</g></g></g>
<g class="lcl-celebrate" fill="#fff3d6"><ellipse class="lcl-burst" cx="${rx}" cy="${ry + 10}" rx="${rr + 8}" ry="${rr * 0.55 + 8}" fill="none" stroke="#ffe2b0" stroke-width=".8"/>
${spark(rx - rr - 7, ry - 4, 3)}${spark(rx + rr + 6, ry - 10, 2.6)}${spark(rx - rr + 4, ry - 18, 2.2)}${spark(rx + rr - 6, ry - 22, 3.2)}${spark(rx + 2, ry - 30, 2.4)}</g>
<path d="M98 231.5c0-5 4-7.5 9-7.5c0 5-3.6 7.5-9 7.5z" fill="#8fae7c" opacity=".9"/>
<path d="M99 230.6L105 225.8" stroke="#2a2522" stroke-width=".7" stroke-linecap="round"/>
<path d="M111.8 231h9.4l-1.6 2h-6.2zM116.6 223.6l3.8 6.6h-3.8zM115.8 224.8l-3 5.4h3z" fill="#8fae7c" opacity=".9"/>
<rect x="36" y="235" width="14" height="3" rx="1.5" fill="#151210"/><rect x="170" y="235" width="14" height="3" rx="1.5" fill="#151210"/>
${o.beans ? bean(30, 239, -20) + bean(40.5, 242.5, 15) + bean(191, 240.5, 25) : ""}
</svg>`;
}

/** Card skeleton. Text nodes are filled later with textContent. */
export function cardMarkup(p) {
  return `<div class="lcl-card" role="dialog" aria-modal="true" aria-labelledby="${p}-t" aria-describedby="${p}-s" tabindex="-1">
<p class="lcl-brandline"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11C1 5 5 1 11 1C11 7 7 11 1 11Z" fill="currentColor"/></svg><span></span></p>
<div class="lcl-artwrap"></div>
<p class="lcl-chip"><b></b><span></span></p>
<ol class="lcl-steps"><li><span class="lcl-dot" aria-hidden="true"></span><span></span></li><li><span class="lcl-dot" aria-hidden="true"></span><span></span></li><li><span class="lcl-dot" aria-hidden="true"></span><span></span></li></ol>
<h2 class="lcl-title" id="${p}-t"></h2>
<p class="lcl-sub" id="${p}-s"></p>
<div class="lcl-foot">
<div class="lcl-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="lcl-track"><div class="lcl-fill"></div></div><span class="lcl-walker"><svg viewBox="0 0 18 22" width="18" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><path class="lcl-leg" d="M7 18.6v2.8"/><path class="lcl-leg lcl-leg2" d="M11 18.6v2.8"/><path d="M2.6 3h12.8l-1.5 13q-.3 2.4-2.7 2.4H6.8q-2.4 0-2.7-2.4z" fill="#fff" fill-opacity=".9"/><path d="M4 8.4h10l-1 7.8q-.2 1.2-1.4 1.2H6.4q-1.2 0-1.4-1.2z" style="fill:var(--lcl-sc)" stroke="none"/><path d="M4 8.4h10l-.3 2.2H4.3z" style="fill:var(--lcl-wt)" stroke="none"/></svg></span><span class="lcl-pct"></span></div>
<button type="button" class="lcl-btn" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm12 1h1.5a2.5 2.5 0 0 1 0 5H16" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="lcl-btn-label"></span><span class="lcl-timer"></span></button>
</div>
<div class="lcl-sr" role="status" aria-live="polite"></div>
</div>`;
}
