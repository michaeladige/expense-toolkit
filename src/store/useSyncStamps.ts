import { useEffect, useRef } from "react";
import type { BackupData } from "../lib/backup";
import { STORAGE_KEYS } from "../lib/constants";
import { EMPTY_DATA, stampChanges, type Stamps } from "../lib/sync";
import { cameFromOtherTab, useLocalStorage } from "./useLocalStorage";

/**
 * Records when each piece of data was last changed on this device (see
 * `lib/sync.ts`). `data` must keep its identity while nothing changes.
 */
export function useSyncStamps(data: BackupData): void {
  // Null until the first run, when everything that differs from a new install
  // is stamped — data from before stamps existed is the user's, and must beat
  // the defaults of a device that joins later.
  const [stamps, setStamps] = useLocalStorage<Stamps | null>(
    STORAGE_KEYS.syncStamps,
    null
  );
  const seen = useRef<BackupData>(stamps === null ? EMPTY_DATA : data);

  useEffect(() => {
    const prev = seen.current;
    if (prev === data && stamps !== null) return;
    seen.current = data;
    // Another tab made (and stamped) these changes. Stamping them here as well
    // would have the two tabs overwrite each other's stamps back and forth.
    const base = { ...prev };
    const adopt = <K extends keyof BackupData>(k: K) => {
      if (data[k] !== prev[k] && cameFromOtherTab(data[k])) base[k] = data[k];
    };
    (Object.keys(data) as (keyof BackupData)[]).forEach(adopt);

    const now = Date.now();
    setStamps((s) => stampChanges(base, data, s ?? {}, now));
  }, [data, stamps, setStamps]);
}
