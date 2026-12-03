import { injectStyles } from "./styles.js";
import { accentTokens } from "./color.js";
import { BASE_Y, getDrink } from "./drinks.js";
import { resolveMessages } from "./messages.js";
import { artMarkup, cardMarkup, topPath } from "./template.js";
import { chime, createBrewSound, soundConfig } from "./sound.js";

const EXIT_MS = 280;
const ART_KEYS = ["drink", "steam", "crema", "beans", "grains"];
/** Préchauffe ends with grinding: the last 20 % of warm-up (8–10 % in progress mode). Flying beans stop here. */
export const GRIND_AT = 0.8;
let seq = 0;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const hasDom = () => typeof window !== "undefined" && typeof document !== "undefined";
const reflow = (el) => void el.getBoundingClientRect();
const mq = (q) => (typeof matchMedia === "function" ? matchMedia(q) : null);
const DARK_Q = "(prefers-color-scheme: dark)";
const RM_Q = "(prefers-reduced-motion: reduce)";
const mixHex = (a, b, t) =>
  `#${[0, 2, 4].map((i) => Math.round(parseInt(a.slice(i + 1, i + 3), 16) * (1 - t) + parseInt(b.slice(i + 1, i + 3), 16) * t).toString(16).padStart(2, "0")).join("")}`;

/** Progress-mode sub-stage: pre-infusion → extraction → last drops (thinning, blonding stream). */
export function pourProfile(p, base = "#3d1e0f", milk) {
  const pre = p >= 10 && p < 20;
  const bar = p < 10 ? (p / 10) * 1.5 : pre ? 1 + ((p - 10) / 10) * 2 : p < 88 ? 9 : p < 95 ? 9 - ((p - 88) / 7) * 6 : 2;
  const width = pre ? 0.9 : p < 35 ? 1.4 + ((p - 20) / 15) * 1.1 : p < 80 ? 2.5 : 2.5 - (Math.min(p, 95) - 80) / 15 * 0.9;
  if (milk) {
    // cappuccino: espresso shot first, then a wider stream of steamed milk
    const m = clamp((p - 50) / 12, 0, 1);
    return { pre, bar, width: width + m * 0.9, color: mixHex(base, milk, m), milk: m > 0.5 };
  }
  const color = mixHex(base, "#b27646", clamp((p - 70) / 25, 0, 1));
  return { pre, bar, width, color };
}

export const DEFAULTS = Object.freeze({
  mode: "indeterminate", // "indeterminate" | "progress"
  progress: 0,
  readyAt: 100,
  drink: "espresso", // "espresso" | "lungo" | "cappuccino"
  locale: "fr", // "fr" | "en"
  tone: "classic", // "classic" | "fun"
  messages: null,
  accentColor: "#c07a3e",
  colors: null, // { machine, trim }
  theme: "auto", // "auto" | "light" | "dark"
  steam: true,
  crema: true,
  beans: false,
  grains: true, // beans fly in when loading starts and stop as soon as grinding begins
  lighting: true, // warm glows, LED cup light, glass sweep, ready burst
  motion: "auto", // "auto" follows prefers-reduced-motion; "reduce" forces the calm version
  brand: "Litha Espresso · Chartres", // small brand line above the machine; false hides it
  steps: true,
  tips: true,
  tipInterval: 3200,
  sound: false, // false | true | { volume, brew, chime }
  muted: false,
  warmup: 1600, // ms of warm-up (incl. grinding) shown in indeterminate mode
  autoCloseDelay: 0,
  closeOnEscape: true,
  closeOnBackdrop: true,
  container: null,
  className: "",
  onOpen: null,
  onReady: null,
  onClose: null,
  onProgress: null,
});

/**
 * Framework-free Litha espresso modal loader.
 * Supports an indeterminate mode (unknown duration) and a 0–100 progress mode.
 */
export class CoffeeLoader {
  constructor(options = {}) {
    this.o = { ...DEFAULTS, ...options };
    this._p = `lcl${++seq}`;
    this._mode = this.o.mode === "progress" ? "progress" : "indeterminate";
    this._progress = clamp(Number(this.o.progress) || 0, 0, 100);
    this._done = false;
    this._open = false;
    this._closing = false;
    this._warm = 1;
    this._tip = 0;
    this._t = {};
    this._ev = {};
    this._last = {};
    this._brew = createBrewSound();
    this._onKey = this._onKey.bind(this);
    this._onMedia = () => this._open && this._render();
  }

  /* ───────────── public API ───────────── */

  get isOpen() {
    return this._open;
  }

  get state() {
    return {
      open: this._open,
      mode: this._mode,
      progress: this._progress,
      ready: this._isReady(),
      phase: this._phase(),
      stage: this._stage(),
      grainsFlying: this._open && !!this.o.grains && this._stage() === "warmup",
      drink: this.o.drink,
      soundPlaying: this._brew.playing,
      muted: !!this.o.muted,
    };
  }

  /** Show the modal (keeps the current mode and progress). */
  open() {
    if (this._open || !hasDom()) return this;
    if (!this._el) this._build();
    clearTimeout(this._t.exit);
    this._closing = false;
    const host = this.o.container || document.body;
    if (!this._el.isConnected) host.appendChild(this._el);
    this._open = true;
    if (!this._lock) {
      this._lock = { overflow: document.body.style.overflow, focus: document.activeElement };
      document.body.style.overflow = "hidden";
    }
    if (this._mode === "indeterminate" && !this._isReady()) this._warmup();
    this._last = {};
    this._render();
    this._r.card.focus({ preventScroll: true });
    document.addEventListener("keydown", this._onKey);
    this._media("add");
    this._emit("open");
    return this;
  }

  /** Hide the modal with its exit transition. */
  close() {
    if (!this._open) return this;
    this._open = false;
    this._closing = true;
    this._stopTimers();
    document.removeEventListener("keydown", this._onKey);
    this._media("remove");
    this._render();
    this._t.exit = setTimeout(() => this._detach(), EXIT_MS);
    this._emit("close");
    return this;
  }

  /** Reset and open. `start()` = indeterminate; `start({ progress: 0 })` = progress mode. */
  start(opts = {}) {
    this._done = false;
    this._mode = opts.mode ? (opts.mode === "progress" ? "progress" : "indeterminate") : opts.progress != null ? "progress" : "indeterminate";
    this._progress = clamp(Number(opts.progress) || 0, 0, 100);
    if (this._open) {
      if (this._mode === "indeterminate") this._warmup();
      this._last.anim = false;
      this._render();
    } else this.open();
    return this;
  }

  /** Abort: close immediately without the ready state. */
  stop() {
    return this.close();
  }

  /** Mark the coffee as ready (steam, message, button, optional auto-close). */
  complete() {
    return this.setReady(true);
  }

  setReady(ready = true) {
    this._done = !!ready;
    this._render();
    return this;
  }

  /** Switch to progress mode and set 0–100. Reaching `readyAt` shows the ready state. */
  setProgress(value) {
    const v = clamp(Number(value) || 0, 0, 100);
    this._mode = "progress";
    if (v < this.o.readyAt) this._done = false;
    this._progress = v;
    this._render();
    this._emit("progress", v);
    return this;
  }

  /** Switch to indeterminate mode (endless brewing loop). */
  setIndeterminate() {
    if (this._mode !== "indeterminate") {
      this._mode = "indeterminate";
      this._done = false;
      this._warm = 1;
      this._render();
    }
    return this;
  }

  /** Mute or unmute the optional sound without changing the other sound settings. */
  setMuted(muted = true) {
    return this.update({ muted: !!muted });
  }

  /** Change any option at runtime. */
  update(options = {}) {
    const prev = this.o;
    this.o = { ...prev, ...options };
    if ("mode" in options) this._mode = options.mode === "progress" ? "progress" : "indeterminate";
    if ("progress" in options) this._progress = clamp(Number(options.progress) || 0, 0, 100);
    if (this._el) {
      if (ART_KEYS.some((k) => k in options && options[k] !== prev[k])) this._renderArt();
      this._applyStatic();
      this._last = { ...this._last, status: null, ready: this._last.ready, anim: this._last.anim };
      this._render();
    }
    return this;
  }

  /** Start, then complete when the promise resolves (or close if it rejects). */
  track(promise) {
    this.start();
    return Promise.resolve(promise).then(
      (v) => {
        this.complete();
        return v;
      },
      (e) => {
        this.close();
        throw e;
      }
    );
  }

  /** Subscribe to "open" | "ready" | "close" | "progress". Returns an unsubscribe function. */
  on(event, fn) {
    (this._ev[event] = this._ev[event] || new Set()).add(fn);
    return () => this._ev[event]?.delete(fn);
  }

  /** Remove the DOM and every listener. */
  destroy() {
    this._stopTimers();
    this._brew.stop();
    clearTimeout(this._t.exit);
    if (hasDom()) document.removeEventListener("keydown", this._onKey);
    this._media("remove");
    this._open = false;
    this._detach();
    this._el = null;
    this._ev = {};
  }

  /* ───────────── internals ───────────── */

  /** Follow live changes of dark mode / reduced motion while open ("add" | "remove"). */
  _media(op) {
    for (const q of [DARK_Q, RM_Q]) {
      const m = mq(q);
      if (m && m.addEventListener) m[`${op}EventListener`]("change", this._onMedia);
    }
  }

  _emit(name, arg) {
    const cb = this.o[`on${name[0].toUpperCase()}${name.slice(1)}`];
    if (typeof cb === "function") cb(arg, this);
    this._ev[name]?.forEach((fn) => fn(arg, this));
  }

  _isReady() {
    return this._done || (this._mode === "progress" && this._progress >= this.o.readyAt);
  }

  /** Finer stage: "warmup" (beans flying) → "grinding" → then the phase ("brewing", "finishing", "ready"). */
  _stage() {
    const ph = this._phase();
    if (ph !== "warming") return ph;
    return (this._mode === "progress" ? this._progress / 10 : this._warm) < GRIND_AT ? "warmup" : "grinding";
  }

  _phase() {
    if (this._isReady()) return "ready";
    if (this._mode === "indeterminate") return this._warm < 1 ? "warming" : "brewing";
    const p = this._progress;
    return p < 10 ? "warming" : p < 95 ? "brewing" : "finishing";
  }

  _build() {
    injectStyles();
    const el = document.createElement("div");
    el.innerHTML = cardMarkup(this._p);
    const card = el.firstElementChild;
    const q = (s) => card.querySelector(s);
    this._el = el;
    this._r = {
      card,
      artwrap: q(".lcl-artwrap"),
      steps: card.querySelectorAll(".lcl-steps li"),
      stepsList: q(".lcl-steps"),
      chip: q(".lcl-chip"),
      title: q(".lcl-title"),
      brand: q(".lcl-brandline"),
      sub: q(".lcl-sub"),
      meter: q(".lcl-meter"),
      fill: q(".lcl-fill"),
      pct: q(".lcl-pct"),
      btn: q(".lcl-btn"),
      btnLabel: q(".lcl-btn-label"),
      timer: q(".lcl-timer"),
      live: q(".lcl-sr"),
    };
    el.addEventListener("click", (e) => {
      if (e.target === el && this.o.closeOnBackdrop && this._isReady()) this.close();
    });
    card.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      e.preventDefault(); // the dialog holds at most one control
      (this._r.btn.hidden ? card : this._r.btn).focus();
    });
    this._r.btn.addEventListener("click", () => this.close());
    this._renderArt();
    this._applyStatic();
  }

  _renderArt() {
    this._cfg = getDrink(this.o.drink);
    this._r.artwrap.innerHTML = artMarkup(this._p, this._cfg, this.o);
    const a = this._r.artwrap;
    Object.assign(this._r, {
      display: a.querySelector(".lcl-display"),
      display2: a.querySelector(".lcl-display2"),
      needle: a.querySelector(".lcl-needle"),
      liquid: a.querySelector(".lcl-liquid"),
      top: a.querySelector(".lcl-top"),
      cup: a.querySelector(".lcl-cup"),
    });
    this._last.anim = false;
  }

  /** Everything that only changes with options (colours, theme, labels). */
  _applyStatic() {
    const o = this.o;
    const r = this._r;
    this._msg = resolveMessages(o.locale, o.messages, o.drink, o.tone);
    const tokens = accentTokens(o.accentColor);
    const st = this._el.style;
    for (const [k, v] of Object.entries(tokens.vars)) st.setProperty(k, v);
    st.setProperty("--lcl-display-ink", tokens.displayInk);
    st.setProperty("--lcl-indet-top", `${-(this._cfg.max * 0.88).toFixed(1)}px`);
    st.setProperty("--lcl-cycle", `${this._cfg.cycle}s`);
    st.setProperty("--lcl-wt", this._cfg.top.colors[1]); // crema of the mini cup on the bar
    for (const k of ["machine", "trim", "bg", "ink", "muted"]) {
      const v = o.colors?.[k];
      if (v) st.setProperty(`--lcl-${k}`, String(v));
      else st.removeProperty(`--lcl-${k}`);
    }
    // drink chip + glass mark: the drink's name, set as text
    const name = this._msg.drinks[o.drink] || o.drink;
    r.chip.firstChild.textContent = name;
    r.chip.lastChild.textContent = this._msg.notes[o.drink] || "";
    const mt = this._el.querySelector(".lcl-mark-t");
    if (mt) mt.textContent = String(name).toUpperCase();
    const steps = o.steps && this._msg.steps;
    r.stepsList.hidden = !steps;
    if (steps) r.steps.forEach((li, i) => (li.lastChild.textContent = steps[i]));
    r.btnLabel.textContent = this._msg.button;
    r.brand.hidden = !o.brand;
    r.brand.lastChild.textContent = o.brand ? String(o.brand) : "";
    r.meter.setAttribute("aria-label", this._msg.progressLabel);
    r.card.setAttribute("lang", o.locale === "en" ? "en" : "fr");
  }

  _render() {
    if (!this._el) return;
    const o = this.o;
    const r = this._r;
    const m = this._msg;
    const cfg = this._cfg;
    const phase = this._phase();
    const stage = this._stage();
    const ready = phase === "ready";
    const progressMode = this._mode === "progress";
    const anim = !progressMode && phase === "brewing";
    const last = this._last;
    const snd = soundConfig(o.muted ? false : o.sound);
    const p = this._progress;
    const prof = progressMode ? pourProfile(p, cfg.stream, cfg.milk) : { pre: false, bar: 9, width: o.drink === "lungo" ? 1.9 : 2.4, color: cfg.stream };
    const fillNow = ready ? 1 : progressMode ? clamp((p - 10) / 85, 0, 1) : 0.6;

    // optional stage-aware machine sound (boiler → pump → pour → last drops), never when muted or off
    if (snd.brew && this._open && !ready) {
      this._brew.start(snd.volume);
      this._brew.set(phase === "warming" ? "warm" : phase === "finishing" ? "end" : prof.pre ? "pre" : "brew", fillNow, snd.volume);
    } else this._brew.stop();

    // Leaving the CSS-driven indeterminate loop: freeze where the animation is, then transition.
    if (last.anim && !anim) {
      for (const el of [r.liquid, r.cup]) {
        const cs = getComputedStyle(el);
        el.style.transform = cs.transform === "none" ? "" : cs.transform;
        el.style.opacity = cs.opacity;
      }
    }

    const theme = o.theme === "light" || o.theme === "dark" ? o.theme : "auto";
    this._el.className = [
      "lcl-overlay",
      `lcl-theme-${theme}`,
      prof.milk && !ready && "is-milk",
      `is-${phase}`,
      (phase === "brewing" || anim) && "is-flowing",
      prof.pre && phase === "brewing" && "is-pre",
      stage === "grinding" && "is-grind",
      o.grains && this._open && stage === "warmup" && "is-grains",
      !o.lighting && "lcl-dim",
      (o.motion === "reduce" || mq(RM_Q)?.matches) && "lcl-rm",
      (theme === "dark" || (theme === "auto" && mq(DARK_Q)?.matches)) && "lcl-dark",
      anim && "is-indet",
      !progressMode && !ready && "is-indet-mode",
      this._closing && "is-closing",
      o.className,
    ]
      .filter(Boolean)
      .join(" ");
    const st = this._el.style;
    st.setProperty("--lcl-f", fillNow.toFixed(3));
    st.setProperty("--lcl-sw", String(+prof.width.toFixed(2)));
    st.setProperty("--lcl-sc", prof.color);

    // liquid level
    if (!anim) {
      const fill = ready ? 1 : progressMode ? clamp((this._progress - 10) / 85, 0, 1) : 0;
      if (last.anim) {
        reflow(r.liquid);
        r.cup.style.transform = "";
        r.cup.style.opacity = "";
      }
      r.liquid.style.transform = `translateY(${-(fill * cfg.max).toFixed(2)}px)`;
      // glass mark: only the part under the coffee line shows, so it is revealed as the cup fills
      const top = cfg.rim[1] + cfg.mark - 6.6;
      st.setProperty("--lcl-mi", `${(clamp((BASE_Y - fill * cfg.max - top) / 14, 0, 1) * 100).toFixed(1)}%`);
      r.top?.setAttribute("d", topPath(cfg, fill));
    } else {
      st.setProperty("--lcl-mi", "0%"); // indeterminate loop: mark shown, settled
      r.liquid.style.transform = "";
      r.liquid.style.opacity = "";
      r.cup.style.transform = "";
      r.cup.style.opacity = "";
      r.top?.setAttribute("d", topPath(cfg, 0.7));
    }

    // machine display (2 lines) + pressure gauge
    const shown = ready ? 100 : Math.round(p);
    const warmFrac = clamp(progressMode ? p / 10 : this._warm, 0, 1);
    const label = (m.drinks[o.drink] || o.drink).toUpperCase();
    const bar = phase === "warming" ? warmFrac * 1.5 : ready ? 1 : progressMode ? prof.bar : 9;
    r.display.textContent =
      phase === "ready"
        ? m.display.ready
        : phase === "warming"
          ? `${Math.round(20 + warmFrac * 73)}°C`
          : phase === "finishing"
            ? "· · ·"
            : progressMode
              ? `${shown}%`
              : m.display.brewing;
    r.display.classList.toggle("lcl-long", r.display.textContent.length > 7);
    r.display2.textContent = stage === "grinding" ? m.display.grind : phase === "warming" || ready ? label : `${bar.toFixed(1)} BAR`;
    r.needle.style.transform = `rotate(${(-135 + (270 * bar) / 15).toFixed(1)}deg)`;

    // progress bar
    if (progressMode || ready) {
      r.fill.style.width = `${shown}%`;
      st.setProperty("--lcl-w", String(shown / 100)); // walking cup rides the bar
      r.pct.textContent = `${shown}%`;
      r.meter.setAttribute("aria-valuenow", String(shown));
    } else {
      r.fill.style.width = "";
      st.removeProperty("--lcl-w");
      r.pct.textContent = "";
      r.meter.removeAttribute("aria-valuenow");
    }
    r.meter.setAttribute("aria-hidden", ready ? "true" : "false");

    // steps
    const step = phase === "warming" ? 0 : ready ? 2 : 1;
    r.steps.forEach((li, i) => {
      li.className = i < step ? "is-done" : i === step ? "is-active" : "";
      if (i === step) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });

    // heading + live region
    const status = ready
      ? m.ready
      : phase === "warming"
        ? m.warming
        : !progressMode
          ? m.indeterminate
          : phase === "finishing" || p >= 88
            ? m.finishing || m.brewing
            : prof.pre
              ? m.preinfusion || m.brewing
              : prof.milk
                ? m.milk || m.brewing
              : m.brewing;
    if (status !== last.status) {
      r.title.textContent = status;
      r.live.textContent = status;
      r.title.classList.remove("lcl-anim");
      reflow(r.title);
      r.title.classList.add("lcl-anim");
    }
    r.card.setAttribute("aria-busy", ready ? "false" : "true");

    // friendly tips while brewing
    const tipsOn = this._open && o.tips && m.tips.length > 0 && !ready && phase !== "warming";
    if (tipsOn && !this._t.tips) {
      this._setSub(m.tips[this._tip % m.tips.length]);
      this._t.tips = setInterval(() => {
        if (document.hidden) return; // no DOM work in a background tab
        this._tip++;
        this._setSub(this._msg.tips[this._tip % this._msg.tips.length]);
      }, Math.max(1500, o.tipInterval));
    } else if (!tipsOn) {
      clearInterval(this._t.tips);
      this._t.tips = 0;
      if (r.sub.textContent !== m.subtitle) this._setSub(m.subtitle, last.ready !== ready);
    }

    // ready transitions
    if (ready !== last.ready) {
      r.btn.hidden = !ready;
      clearTimeout(this._t.auto);
      r.timer.classList.remove("is-on");
      if (ready && this._open) {
        const delay = Math.max(0, Number(o.autoCloseDelay) || 0);
        if (delay > 0) {
          r.timer.style.animationDuration = `${delay}ms`;
          reflow(r.timer);
          r.timer.classList.add("is-on");
          this._t.auto = setTimeout(() => this.close(), delay);
        }
        const a = document.activeElement;
        if (!a || a === document.body || r.card.contains(a)) r.btn.focus({ preventScroll: true });
        if (last.ready === false && snd.chime) chime(snd.volume);
        if (last.ready === false) this._emit("ready");
      }
    }

    this._last = { status, ready, anim, phase };
  }

  _setSub(text, animate = true) {
    const s = this._r.sub;
    s.textContent = text;
    if (!animate) return;
    s.classList.remove("lcl-anim");
    reflow(s);
    s.classList.add("lcl-anim");
  }

  _warmup() {
    clearInterval(this._t.warm);
    const ms = Math.max(0, Number(this.o.warmup) || 0);
    if (!ms) {
      this._warm = 1;
      return;
    }
    this._warm = 0;
    const t0 = Date.now();
    this._t.warm = setInterval(() => {
      this._warm = Math.min(1, (Date.now() - t0) / ms);
      if (this._warm >= 1 || this._mode !== "indeterminate") {
        this._warm = 1;
        clearInterval(this._t.warm);
      }
      this._render();
    }, 120);
  }

  _stopTimers() {
    clearInterval(this._t.warm);
    clearInterval(this._t.tips);
    clearTimeout(this._t.auto);
    this._t.tips = 0;
    this._warm = 1;
  }

  _detach() {
    this._closing = false;
    this._el?.remove();
    if (this._lock) {
      document.body.style.overflow = this._lock.overflow;
      const f = this._lock.focus;
      this._lock = null;
      if (f && typeof f.focus === "function" && f.isConnected) f.focus({ preventScroll: true });
    }
  }

  _onKey(e) {
    if (e.key === "Escape" && this.o.closeOnEscape && this._isReady()) {
      e.preventDefault();
      this.close();
    }
  }
}

export function createCoffeeLoader(options) {
  return new CoffeeLoader(options);
}
