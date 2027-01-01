import { useCallback, useEffect, useRef, useState } from "react";

/** Values received from another tab rather than set in this one. */
const fromOtherTab = new WeakSet<object>();

export function cameFromOtherTab(value: object): boolean {
  return fromOtherTab.has(value);
}

/**
 * State hook backed by localStorage. Reads the initial value once, writes on
 * change, and keeps multiple tabs in sync via the `storage` event.
 *
 * The third element reads the latest value, including updates React hasn't
 * rendered yet. Cloud sync needs that: merging into a stale copy would drop
 * whatever was entered in between.
 */
export function useLocalStorage<T>(
  key: string,
  initial: T
): [T, (value: T | ((prev: T) => T)) => void, () => T] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const latest = useRef(value);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable (e.g. private mode) — keep in-memory state.
    }
  }, [key, value]);

  const set = useCallback((next: T | ((prev: T) => T)) => {
    latest.current =
      typeof next === "function" ? (next as (prev: T) => T)(latest.current) : next;
    setValue(latest.current);
  }, []);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === key && e.newValue != null) {
        try {
          const next = JSON.parse(e.newValue) as T;
          if (typeof next === "object" && next !== null) fromOtherTab.add(next);
          set(next);
        } catch {
          /* ignore malformed cross-tab writes */
        }
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key, set]);

  const get = useCallback(() => latest.current, []);

  return [value, set, get];
}
