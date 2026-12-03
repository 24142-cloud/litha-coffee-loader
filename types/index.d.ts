export type LoaderMode = "indeterminate" | "progress";
export type Drink = "espresso" | "lungo" | "cappuccino";
export type Locale = "fr" | "en";
export type Theme = "auto" | "light" | "dark";
export type Tone = "classic" | "fun";
export type Phase = "warming" | "brewing" | "finishing" | "ready";
export type LoaderEvent = "open" | "ready" | "close" | "progress";

export interface LoaderMessages {
  warming: string;
  /** Heading while pouring in progress mode. `{drink}` is replaced by the drink label. */
  brewing: string;
  /** Heading while pouring in indeterminate mode. */
  indeterminate: string;
  /** Progress mode, 10–20 %: thin drips at low pressure. */
  preinfusion: string;
  /** Progress mode, last drops (≥ 88 %). */
  finishing: string;
  /** Cappuccino only, ~50–88 %: the steamed-milk stage. */
  milk: string;
  ready: string;
  button: string;
  subtitle: string;
  /** Exactly three labels for the step indicator. */
  steps: [string, string, string];
  /** Light, friendly lines rotated under the heading while brewing. */
  tips: string[];
  display: { brewing: string; ready: string; grind: string };
  progressLabel: string;
  drinks: Record<Drink, string>;
  /** Short description shown in the drink chip, e.g. "court et intense". */
  notes: Record<Drink, string>;
}

export interface LoaderColors {
  /** Machine body colour. */
  machine?: string;
  /** Copper trim, gauge bezel and brand lettering. */
  trim?: string;
  /** Card background / text / secondary text (overrides the theme). */
  bg?: string;
  ink?: string;
  muted?: string;
}

export interface CoffeeLoaderOptions {
  /** Default "indeterminate". */
  mode?: LoaderMode;
  /** 0–100, used in progress mode. */
  progress?: number;
  /** Progress at which the ready state appears. Default 100. */
  readyAt?: number;
  /** Default "espresso". */
  drink?: Drink;
  /** Default "fr". */
  locale?: Locale;
  /** "fun" swaps in lighthearted coffee × developer copy. Default "classic". */
  tone?: Tone;
  /** Overrides merged over the locale preset. */
  messages?: Partial<Omit<LoaderMessages, "display" | "drinks" | "notes">> & {
    display?: Partial<LoaderMessages["display"]>;
    drinks?: Partial<LoaderMessages["drinks"]>;
    notes?: Partial<LoaderMessages["notes"]>;
  };
  /** Any CSS colour. Text, bars and button colours are adjusted for WCAG contrast. */
  accentColor?: string;
  colors?: LoaderColors;
  theme?: Theme;
  /** Visual extras. Defaults: steam true, crema true, beans false. */
  steam?: boolean;
  crema?: boolean;
  beans?: boolean;
  /** Beans fly in when loading starts and stop as soon as grinding begins. Default true. */
  grains?: boolean;
  /** Show the three-step indicator. Default true. */
  steps?: boolean;
  /** Rotate friendly tips while brewing. Default true. */
  tips?: boolean;
  /** Milliseconds between tips. Default 3200. */
  tipInterval?: number;
  /**
   * Synthesised sound (Web Audio, no files). Off by default.
   * `true` = quiet brewing sound while pouring + "ready" chime.
   * Object form: `{ volume?: 0–1, brew?: boolean, chime?: boolean }`.
   */
  sound?: boolean | { volume?: number; brew?: boolean; chime?: boolean };
  /** Warm-up duration (ms) shown in indeterminate mode. Default 1200. */
  warmup?: number;
  /** Close automatically this long (ms) after ready. 0 = off. */
  autoCloseDelay?: number;
  /** Escape closes once ready. Default true. */
  closeOnEscape?: boolean;
  /** Backdrop click closes once ready. Default true. */
  closeOnBackdrop?: boolean;
  /** Where the overlay is appended. Default document.body. */
  container?: HTMLElement | null;
  /** Extra class on the overlay. */
  className?: string;
  onOpen?: (arg: undefined, loader: CoffeeLoader) => void;
  onReady?: (arg: undefined, loader: CoffeeLoader) => void;
  onClose?: (arg: undefined, loader: CoffeeLoader) => void;
  onProgress?: (progress: number, loader: CoffeeLoader) => void;
}

export interface LoaderState {
  open: boolean;
  mode: LoaderMode;
  progress: number;
  ready: boolean;
  phase: Phase;
  /** Finer stage: "warmup" (beans flying) | "grinding" | "brewing" | "finishing" | "ready". */
  stage: "warmup" | "grinding" | Exclude<Phase, "warming">;
  /** True while the flying beans are animating. */
  grainsFlying: boolean;
  drink: Drink;
  /** True while the optional brewing sound is playing. */
  soundPlaying: boolean;
}

export declare class CoffeeLoader {
  constructor(options?: CoffeeLoaderOptions);
  readonly isOpen: boolean;
  readonly state: LoaderState;
  /** Show the modal, keeping the current mode and progress. */
  open(): this;
  /** Hide the modal with its exit transition. */
  close(): this;
  /** Reset and open. No argument = indeterminate; `{ progress: 0 }` = progress mode. */
  start(options?: { mode?: LoaderMode; progress?: number }): this;
  /** Abort: close without showing the ready state. */
  stop(): this;
  /** Show the ready state. */
  complete(): this;
  setReady(ready?: boolean): this;
  /** Switch to progress mode and set 0–100. */
  setProgress(value: number): this;
  /** Switch to the endless indeterminate loop. */
  setIndeterminate(): this;
  /** Change options at runtime. */
  update(options: CoffeeLoaderOptions): this;
  /** start(), then complete() when the promise resolves or close() if it rejects. */
  track<T>(promise: Promise<T> | T): Promise<T>;
  on(event: "progress", fn: (progress: number, loader: CoffeeLoader) => void): () => void;
  on(event: Exclude<LoaderEvent, "progress">, fn: (arg: undefined, loader: CoffeeLoader) => void): () => void;
  /** Remove the DOM and all listeners. */
  destroy(): void;
}

export declare function createCoffeeLoader(options?: CoffeeLoaderOptions): CoffeeLoader;
export declare const DEFAULTS: Readonly<Required<Omit<CoffeeLoaderOptions, "messages" | "colors" | "container">>>;
export declare const DRINK_IDS: Drink[];
export declare const MESSAGES: Record<Locale, LoaderMessages>;
export declare const FUN_MESSAGES: Record<Locale, Partial<LoaderMessages>>;
export declare const CSS: string;
export declare function injectStyles(): void;
export declare function accentTokens(color: string): {
  vars: Record<string, string>;
  accent: string;
  displayInk: string;
};
