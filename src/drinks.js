/**
 * Drink variants. Each one defines its glass (SVG paths) and the liquid layers.
 * All glasses share the same inner bottom (y = 197) so the pour lines up.
 */

export const BASE_Y = 199; // liquid baseline, just under the inner bottom of every glass

export const DRINKS = {
  espresso: {
    // tapered double-wall tumbler: wide rim, narrow foot, ~4 px glass wall and a thick visible base
    outer: "M81 140 L88 199 Q88.6 206 95 206 H125 Q131.4 206 132 199 L139 140",
    inner: "M85 142.5 L91 190 Q91.6 196.5 97 197 H123 Q128.4 196.5 129 190 L135 142.5 Z",
    base: "M92 199 Q93 204 97 204.2 H123 Q127 204 128 199 Z",
    rim: [110, 140, 29],
    shine: ["M87.2 149 L92.2 189", "M132.8 151 L131.4 170"],
    max: 44,
    body: ["#5c3018", "#2e170a", "#120804"],
    top: { colors: ["#f6d095", "#d9984c", "#94562a"], min: 3, max: 8 },
    specks: { color: "#8f5126", xs: [96, 104, 118, 126] },
    steamY: 136,
    stream: "#3d1e0f",
    mark: 26, // y offset of the glass mark below the rim
    cycle: 4.4, // short, quick shot
  },
  lungo: {
    outer: "M86 126 L91 199 Q91.6 206 97 206 H123 Q128.4 206 129 199 L134 126",
    inner: "M89.5 128.5 L94 190 Q94.6 196.5 99 197 H121 Q125.4 196.5 126 190 L130.5 128.5 Z",
    base: "M94.5 199 Q95.5 204 99 204.2 H121 Q124.5 204 125.5 199 Z",
    rim: [110, 126, 24],
    shine: ["M91.6 135 L95.2 189", "M128.6 137 L127.4 158"],
    max: 57,
    body: ["#7d4826", "#4a2613", "#1d0e06"],
    top: { colors: ["#ecc68c", "#c3854a", "#7f4a25"], min: 2, max: 4.5 },
    specks: { color: "#9a5a2c", xs: [100, 112, 121] },
    steamY: 122,
    stream: "#5c321a", // longer, lighter extraction
    mark: 34,
    cycle: 7.6, // long, slow pour
  },
  cappuccino: {
    outer: "M74 150 C75 178 80 200 92 206 H128 C140 200 145 178 146 150",
    inner: "M77.5 152 C78.5 177 83 193 93 197 H127 C137 193 141.5 177 142.5 152 Z",
    base: "M93 198.4 C100 203.6 120 203.6 127 198.4 Z",
    rim: [110, 150, 36],
    shine: ["M81 160 C82 174 85 185 89.5 191", "M139.5 160 C139 167 138 173 136.5 177"],
    max: 46, // the foam reaches the rim, then a dome rises above it
    body: ["#8a5a3a", "#5a3520", "#26140a"],
    top: { colors: ["#fffaf3", "#f1e4d2", "#d6bf9f"], min: 3, max: 13, foam: true },
    specks: { color: "#6b3f22", xs: [88, 97, 104, 113, 121, 129, 135] },
    steamY: 140,
    stream: "#3d1e0f",
    milk: "#f3e9db", // the pour turns to steamed milk in the second half
    mark: 28,
    cycle: 6.4,
  },
};

export const DRINK_IDS = Object.keys(DRINKS);
export const getDrink = (id) => DRINKS[id] || DRINKS.espresso;
