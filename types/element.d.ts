import type { CoffeeLoader, CoffeeLoaderOptions, Drink, Locale, Theme, Tone, LoaderMessages, LoaderColors } from "./index.js";

/**
 * <litha-coffee-loader> — framework-neutral custom element (Vue, Angular, Svelte, plain HTML).
 * Events: litha-open, litha-ready, litha-close, litha-progress (detail: { progress }).
 */
export declare class LithaCoffeeLoaderElement extends HTMLElement {
  open: boolean;
  /** 0–100, or null for indeterminate. */
  progress: number | null;
  indeterminate: boolean;
  ready: boolean;
  drink: Drink | null;
  locale: Locale | null;
  tone: Tone | null;
  theme: Theme | null;
  accentColor: string | null;
  steam: boolean;
  crema: boolean;
  beans: boolean;
  grains: boolean;
  steps: boolean;
  tips: boolean;
  sound: boolean;
  autoCloseDelay: number | null;
  readyAt: number | null;
  warmup: number | null;
  tipInterval: number | null;
  closeOnEscape: boolean;
  closeOnBackdrop: boolean;
  messages: CoffeeLoaderOptions["messages"];
  colors: LoaderColors | undefined;
  readonly loader: CoffeeLoader | null;
  start(options?: { mode?: "indeterminate" | "progress"; progress?: number }): this;
  stop(): this;
  complete(): this;
  setProgress(value: number): this;
  setIndeterminate(): this;
  update(options: CoffeeLoaderOptions): this;
  track<T>(promise: Promise<T> | T): Promise<T>;
}

/** Register the element. Default tag: "litha-coffee-loader". Safe to call more than once. */
export declare function defineCoffeeLoaderElement(tag?: string): void;
export declare function parseBool(value: string | null | undefined): boolean;
export declare function readAttributeOptions(el: Element): CoffeeLoaderOptions;

declare global {
  interface HTMLElementTagNameMap {
    "litha-coffee-loader": LithaCoffeeLoaderElement;
  }
}
