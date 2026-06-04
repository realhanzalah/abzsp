"use client";

import { useEffect, useState } from "react";

/**
 * SSR-safe localStorage-backed state.
 * Initializes with `initialValue` on the server / first paint, then hydrates
 * from localStorage in an effect to avoid hydration mismatches. The third
 * tuple element reports whether hydration from storage has completed.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage after mount. Reading during render would cause
  // an SSR/client hydration mismatch, so the effect-based read is intentional.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) setValue(JSON.parse(stored) as T);
    } catch {
      /* ignore corrupt / unavailable storage */
    }
    setHydrated(true);
  }, [key]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable */
    }
  }, [key, value, hydrated]);

  return [value, setValue, hydrated] as const;
}
