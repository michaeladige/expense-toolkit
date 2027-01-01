import { useCallback, useEffect, useRef } from "react";
import type { BackupData } from "../lib/backup";
import { STORAGE_KEYS } from "../lib/constants";
import {
  EMPTY_DATA,
  mergeRecords,
  stampChanges,
  type RecordSet,
  type Snapshot,
  type Stamps,
} from "../lib/sync";
import { cameFromOtherTab, useLocalStorage } from "./useLocalStorage";

const SLICES = Object.keys(EMPTY_DATA) as (keyof BackupData)[];

/**
 * Records when each piece of data was last changed on this device (see
 * `lib/sync.ts`), and folds other devices' changes in without counting them as
 * made here. `getData`/`setData` must be stable.
 */
export function useSyncStamps(
  data: BackupData,
  getData: () => BackupData,
  setData: (data: BackupData) => void
) {
  // Null until the first run, when everything that differs from a new install
  // is stamped — data from before stamps existed is the user's, and must beat
  // the defaults of a device that joins later.
  const [stamps, setStamps, getStamps] = useLocalStorage<Stamps | null>(
    STORAGE_KEYS.syncStamps,
    null
  );
  const seen = useRef<BackupData>(stamps === null ? EMPTY_DATA : data);

  const snapshot = useCallback((): Snapshot => {
    const prev = seen.current;
    const next = getData();
    const known = getStamps();
    if (known !== null && SLICES.every((k) => prev[k] === next[k])) {
      return { data: next, stamps: known };
    }
    seen.current = next;
    // Another tab made (and stamped) these changes. Stamping them here as well
    // would have the two tabs overwrite each other's stamps back and forth.
    const base = { ...prev };
    const adopt = <K extends keyof BackupData>(k: K) => {
      if (next[k] !== prev[k] && cameFromOtherTab(next[k])) base[k] = next[k];
    };
    SLICES.forEach(adopt);

    const updated = stampChanges(base, next, known ?? {}, Date.now());
    if (updated !== known) setStamps(updated);
    return { data: next, stamps: updated };
  }, [getData, getStamps, setStamps]);

  useEffect(() => {
    snapshot();
  }, [data, snapshot]);

  const merge = useCallback(
    (remote: RecordSet) => {
      const merged = mergeRecords(snapshot(), remote);
      if (!merged) return;
      // Already accounted for, so the next pass doesn't stamp it as ours.
      seen.current = merged.data;
      setStamps(merged.stamps);
      setData(merged.data);
    },
    [snapshot, setStamps, setData]
  );

  return { snapshot, merge };
}
