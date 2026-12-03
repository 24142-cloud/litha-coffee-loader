/**
 * Thin, optional React wrapper around the vanilla core.
 * Import from "@zeroentropy/litha-coffee-loader/react". React is an optional peer dependency.
 * Written without JSX so it needs no build step of its own.
 */
import { useEffect, useRef } from "react";
import { CoffeeLoader } from "./index.js";

const optionsKey = (options) => JSON.stringify(options, (k, v) => (k === "container" ? undefined : v));

/** Imperative hook: returns a ref to a CoffeeLoader instance (null during SSR / before mount). */
export function useCoffeeLoader(options = {}) {
  const ref = useRef(null);
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    const cb = (name) => (...args) => latest.current[name]?.(...args);
    const loader = new CoffeeLoader({
      ...latest.current,
      onOpen: cb("onOpen"),
      onReady: cb("onReady"),
      onClose: cb("onClose"),
      onProgress: cb("onProgress"),
    });
    ref.current = loader;
    return () => {
      loader.destroy();
      ref.current = null;
    };
  }, []);

  const { onOpen, onReady, onClose, onProgress, ...rest } = options;
  const key = optionsKey(rest);
  useEffect(() => {
    ref.current?.update(rest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return ref;
}

/**
 * Declarative component. Renders nothing itself: the core mounts the modal on document.body.
 *   <LithaCoffeeLoader isOpen={loading} progress={pct} onClose={() => setLoading(false)} />
 * Omit `progress` (or pass `indeterminate`) for the endless brewing loop.
 */
export function LithaCoffeeLoader({ isOpen = false, progress, indeterminate = false, isReady, ...options }) {
  const ref = useCoffeeLoader(options);

  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    if (indeterminate || progress == null) l.setIndeterminate();
    else l.setProgress(progress);
  }, [progress, indeterminate]);

  useEffect(() => {
    if (typeof isReady === "boolean") ref.current?.setReady(isReady);
  }, [isReady]);

  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    if (isOpen) l.open();
    else l.close();
  }, [isOpen]);

  return null;
}

export default LithaCoffeeLoader;
