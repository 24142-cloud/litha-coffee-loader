import type { CoffeeLoader, CoffeeLoaderOptions } from "./index.js";

export interface LithaCoffeeLoaderProps extends Omit<CoffeeLoaderOptions, "mode" | "progress"> {
  /** Show or hide the modal. */
  isOpen?: boolean;
  /** 0–100. Omit for the indeterminate loop. */
  progress?: number;
  /** Force the indeterminate loop even if `progress` is set. */
  indeterminate?: boolean;
  /** Force the ready state on or off. */
  isReady?: boolean;
}

/** Renders nothing itself; the core mounts the modal on document.body. */
export declare function LithaCoffeeLoader(props: LithaCoffeeLoaderProps): null;
export default LithaCoffeeLoader;

/** Imperative access: `const loader = useCoffeeLoader(opts); loader.current?.start();` */
export declare function useCoffeeLoader(options?: CoffeeLoaderOptions): { readonly current: CoffeeLoader | null };
