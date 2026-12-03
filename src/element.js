/**
 * <litha-coffee-loader> custom element: the framework-neutral bridge for Vue, Angular, Svelte or plain HTML.
 * The element itself renders nothing; the core mounts the modal on document.body.
 *
 *   <litha-coffee-loader open progress="42" drink="lungo" tone="fun"></litha-coffee-loader>
 *
 * Attributes ↔ properties: open, progress (absent = indeterminate), indeterminate, ready,
 * drink, locale, tone, theme, accent-color, steam, crema, beans, steps, tips, sound,
 * auto-close-delay, ready-at, warmup, tip-interval, close-on-escape, close-on-backdrop.
 * Property-only: messages, colors. Methods: start, stop, complete, setProgress, setIndeterminate, track, update.
 * Events (bubbling, composed): litha-open, litha-ready, litha-close, litha-progress (detail.progress).
 */
import { CoffeeLoader, DEFAULTS } from "./loader.js";

const BOOL = ["steam", "crema", "beans", "grains", "steps", "tips", "sound", "close-on-escape", "close-on-backdrop"];
const STR = ["drink", "locale", "tone", "theme", "accent-color"];
const NUM = ["auto-close-delay", "ready-at", "warmup", "tip-interval"];
const STATE = ["open", "progress", "indeterminate", "ready"];
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

/** Present and not "false" → true. */
export const parseBool = (v) => v != null && v !== "false";

/** Read option attributes; absent ones fall back to DEFAULTS so removing an attribute resets it. */
export function readAttributeOptions(el) {
  const o = {};
  for (const a of BOOL) o[camel(a)] = el.hasAttribute(a) ? parseBool(el.getAttribute(a)) : DEFAULTS[camel(a)];
  for (const a of STR) o[camel(a)] = el.hasAttribute(a) ? el.getAttribute(a) : DEFAULTS[camel(a)];
  for (const a of NUM) {
    const n = Number(el.getAttribute(a));
    o[camel(a)] = el.hasAttribute(a) && Number.isFinite(n) ? n : DEFAULTS[camel(a)];
  }
  return o;
}

const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

export class LithaCoffeeLoaderElement extends Base {
  static get observedAttributes() {
    return [...STATE, ...BOOL, ...STR, ...NUM];
  }

  constructor() {
    super();
    this._loader = null;
    this._extra = {}; // property-only options (messages, colors)
    this._wasOpen = false;
  }

  connectedCallback() {
    this.style.display = "none";
    // Properties set before the element was defined (common in Vue/Angular) shadow our accessors.
    for (const p of [...PROPS, "messages", "colors"]) {
      if (Object.hasOwn(this, p)) {
        const v = this[p];
        delete this[p];
        this[p] = v;
      }
    }
    if (!this._loader) {
      const fire = (name, detail) =>
        this.dispatchEvent(new CustomEvent(`litha-${name}`, { detail, bubbles: true, composed: true }));
      this._loader = new CoffeeLoader({
        ...readAttributeOptions(this),
        ...this._extra,
        onOpen: () => fire("open"),
        onReady: () => fire("ready"),
        onProgress: (progress) => fire("progress", { progress }),
        onClose: () => {
          this._wasOpen = false;
          if (this.hasAttribute("open")) {
            this._quiet = true;
            this.removeAttribute("open"); // keep the attribute in sync when the user dismisses
            this._quiet = false;
          }
          fire("close");
        },
      });
    }
    this._sync();
  }

  disconnectedCallback() {
    this._loader?.destroy();
    this._loader = null;
    this._wasOpen = false;
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (!this._loader || this._quiet || oldValue === newValue) return;
    if (STATE.includes(name)) this._sync();
    else this._loader.update(readAttributeOptions(this));
  }

  _sync() {
    const l = this._loader;
    if (!l) return;
    const raw = this.getAttribute("progress");
    const progress = this.hasAttribute("indeterminate") || raw == null || raw === "" ? null : Number(raw);
    const open = parseBool(this.getAttribute("open"));
    if (open && !this._wasOpen) {
      l.start(progress == null ? {} : { progress }); // opening = a fresh brew
    } else if (progress == null) l.setIndeterminate();
    else l.setProgress(progress);
    if (this.hasAttribute("ready")) l.setReady(parseBool(this.getAttribute("ready")));
    if (!open && this._wasOpen) l.close();
    this._wasOpen = open;
  }

  /* imperative API (delegates to the core) */
  get loader() {
    return this._loader;
  }
  start(opts) {
    this._quiet = true;
    this.setAttribute("open", "");
    this._quiet = false;
    this._wasOpen = true;
    this._loader?.start(opts);
    return this;
  }
  stop() {
    this._loader?.stop();
    return this;
  }
  complete() {
    this._loader?.complete();
    return this;
  }
  setProgress(v) {
    this.progress = v;
    return this;
  }
  setIndeterminate() {
    this.progress = null;
    return this;
  }
  update(options) {
    this._extra = { ...this._extra, ...options };
    this._loader?.update(options);
    return this;
  }
  track(promise) {
    this.start();
    return Promise.resolve(promise).then(
      (v) => (this.complete(), v),
      (e) => {
        this.stop();
        throw e;
      }
    );
  }

  /* property-only options */
  get messages() {
    return this._extra.messages;
  }
  set messages(v) {
    this.update({ messages: v });
  }
  get colors() {
    return this._extra.colors;
  }
  set colors(v) {
    this.update({ colors: v });
  }
}

// attribute-reflecting properties (camelCase): el.open = true, el.progress = 42, el.accentColor = "#c2414b"…
const PROPS = [];
for (const a of [...STATE, ...BOOL, ...STR, ...NUM]) {
  const p = camel(a);
  PROPS.push(p);
  const isBool = a === "open" || a === "indeterminate" || a === "ready" || BOOL.includes(a);
  const isNum = a === "progress" || NUM.includes(a);
  Object.defineProperty(LithaCoffeeLoaderElement.prototype, p, {
    configurable: true,
    get() {
      const v = this.getAttribute(a);
      if (isBool) return parseBool(v);
      if (isNum) return v == null || v === "" ? null : Number(v);
      return v;
    },
    set(v) {
      if (isBool) {
        if (v === undefined) this.removeAttribute(a);
        else this.setAttribute(a, v ? "" : "false");
        if (!v && (a === "open" || a === "indeterminate")) this.removeAttribute(a);
      } else if (v == null || v === "") this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    },
  });
}

/** Register the element (default tag: litha-coffee-loader). Safe to call more than once. */
export function defineCoffeeLoaderElement(tag = "litha-coffee-loader") {
  if (typeof customElements === "undefined" || customElements.get(tag)) return;
  customElements.define(tag, class extends LithaCoffeeLoaderElement {});
}
