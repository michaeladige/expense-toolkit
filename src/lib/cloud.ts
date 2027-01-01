import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import { fingerprints, type RecordSet, type Snapshot } from "./sync";

/**
 * One Firestore document per record, at users/{uid}/records/{encoded key}:
 *   v  the record as JSON, or null for a tombstone
 *   at the record's stamp (0 when unstamped)
 *   t  server time of the write; lets a device fetch only what's new to it
 */
interface CloudDoc {
  v: string | null;
  at: number;
  t: Timestamp | null;
}

/** What this device knows about the cloud's contents. Persisted. */
export interface CloudState {
  uid: string;
  email: string;
  /** Latest `t` received, epoch ms. */
  cursor: number;
  /** Record key -> fingerprint of the version the cloud holds. */
  seen: Record<string, string>;
}

/** Re-read a little before the cursor: writes can commit slightly out of order. */
const CURSOR_OVERLAP_MS = 10 * 60 * 1000;
/** Firestore allows 500 writes per batch. */
const BATCH_SIZE = 400;
const PUSH_DELAY_MS = 800;

export type LinkStatus = "connecting" | "synced" | "offline" | "error";

interface Options {
  uid: string;
  getCloud: () => CloudState | null;
  setCloud: (next: CloudState) => void;
  /** Current local state, with every change stamped. */
  snapshot: () => Snapshot;
  /** Fold cloud records into the local state. */
  merge: (remote: RecordSet) => void;
  /** `code` is Firestore's error code when status is "error". */
  onStatus: (status: LinkStatus, code?: string) => void;
}

export interface CloudLink {
  /** Upload local changes shortly; call whenever the state may have changed. */
  schedulePush: () => void;
  /** Upload right away, e.g. because the page is being hidden. */
  flush: () => void;
  stop: () => void;
}

/**
 * Keep the local state and the cloud in step until stopped.
 *
 * Always pulls before the first push, so an old offline edit is merged with
 * what happened since instead of overwriting it. Two devices can still cross
 * mid-air and leave the older version in the cloud; whoever holds the newer one
 * then sees the cloud differ from its own state and uploads it again.
 */
export function openCloudLink({
  uid,
  getCloud,
  setCloud,
  snapshot,
  merge,
  onStatus,
}: Options): CloudLink {
  const records = collection(db, "users", uid, "records");
  const since = Math.max(0, (getCloud()?.cursor ?? 0) - CURSOR_OVERLAP_MS);
  let pulled = false;
  let pushing = false;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const fail = (e: unknown) => {
    if (stopped) return;
    console.warn("Cloud sync failed", e);
    onStatus("error", (e as { code?: string }).code);
  };

  async function push() {
    clearTimeout(timer);
    const cloud = getCloud();
    if (!pulled || pushing || stopped || !cloud) return;
    const snap = snapshot();
    const changed = [...fingerprints(snap)].filter(([k, f]) => cloud.seen[k] !== f.print);
    if (changed.length === 0) return;

    pushing = true;
    try {
      // Offline, commit() waits for the connection. `seen` is only updated when
      // the write comes back through the listener, so closing the page
      // meanwhile loses nothing: the next session uploads it.
      for (let i = 0; i < changed.length; i += BATCH_SIZE) {
        const batch = writeBatch(db);
        for (const [key, f] of changed.slice(i, i + BATCH_SIZE)) {
          batch.set(doc(records, encodeURIComponent(key)), {
            v: f.json,
            at: snap.stamps[key] ?? 0,
            t: serverTimestamp(),
          });
        }
        await batch.commit();
      }
    } catch (e) {
      fail(e);
      return;
    } finally {
      pushing = false;
    }
    // Pick up anything changed while the upload was in flight.
    schedulePush();
  }

  function schedulePush() {
    if (stopped) return;
    clearTimeout(timer);
    timer = setTimeout(() => void push(), PUSH_DELAY_MS);
  }

  const unsubscribe = onSnapshot(
    query(records, where("t", ">", Timestamp.fromMillis(since))),
    { includeMetadataChanges: true },
    (snap) => {
      const incoming: RecordSet = { records: new Map(), stamps: {} };
      const keys: string[] = [];
      let cursor = getCloud()?.cursor ?? 0;
      for (const change of snap.docChanges({ includeMetadataChanges: true })) {
        // Our own write, not confirmed yet; it arrives again once it is.
        if (change.type === "removed" || change.doc.metadata.hasPendingWrites) continue;
        const key = decodeURIComponent(change.doc.id);
        const { v, at, t } = change.doc.data() as CloudDoc;
        if (v !== null) incoming.records.set(key, JSON.parse(v));
        if (at > 0) incoming.stamps[key] = at;
        keys.push(key);
        if (t) cursor = Math.max(cursor, t.toMillis());
      }

      const cloud = getCloud();
      if (cloud && keys.length > 0) {
        const prints = fingerprints(incoming);
        const seen = { ...cloud.seen };
        for (const k of keys) seen[k] = prints.get(k)?.print ?? "";
        // Merge first: if saving `seen` came first and the merge then failed,
        // the stale local version would look like a change worth uploading.
        merge(incoming);
        setCloud({ ...cloud, cursor, seen });
      }

      if (snap.metadata.fromCache) {
        onStatus(pulled || !navigator.onLine ? "offline" : "connecting");
        return;
      }
      pulled = true;
      onStatus("synced");
      schedulePush();
    },
    fail
  );

  return {
    schedulePush,
    flush: () => void push(),
    stop: () => {
      stopped = true;
      clearTimeout(timer);
      unsubscribe();
    },
  };
}
