import { useCallback, useEffect, useRef, useState } from "react";
import type { CloudLink, CloudState, LinkStatus } from "../lib/cloud";
import { STORAGE_KEYS } from "../lib/constants";
import { receivesPush } from "../lib/notify";
import type { RecordSet, Snapshot } from "../lib/sync";
import { useLocalStorage } from "../store/useLocalStorage";

/** "off" = not signed in. */
export type SyncStatus = "off" | LinkStatus;

/** Translated at the UI boundary as `sync.error.<code>`. */
export type SyncError = "denied" | "session" | "popup" | "network" | "unknown";

export interface CloudSync {
  status: SyncStatus;
  error: SyncError | null;
  /** Signed-in account, or null. */
  email: string | null;
  uid: string | null;
  busy: boolean;
  /** Fetch the sign-in code ahead of the tap: browsers only allow the popup
   *  right after a tap, and a slow download in between would get it blocked. */
  prepare: () => void;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const LOCK = "expense-toolkit:sync";

const loadFirebase = () => import("../lib/firebase");
const loadCloud = () => import("../lib/cloud");

function signInError(e: unknown): SyncError | null {
  switch ((e as { code?: string }).code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null; // changed their mind
    case "auth/popup-blocked":
      return "popup";
    case "auth/network-request-failed":
      return "network";
    default:
      return "unknown";
  }
}

interface Args {
  /** Changes identity whenever the synced state does. */
  data: unknown;
  snapshot: () => Snapshot;
  merge: (remote: RecordSet) => void;
}

/**
 * Optional sync through the user's Firebase project. Does nothing — and loads
 * nothing — until they sign in; after that it reconnects on every open.
 */
export function useCloudSync({ data, snapshot, merge }: Args): CloudSync {
  const [cloud, setCloud, getCloud] = useLocalStorage<CloudState | null>(
    STORAGE_KEYS.cloud,
    null
  );
  const [link, setLink] = useState<{ status: LinkStatus; error: SyncError | null }>({
    status: "connecting",
    error: null,
  });
  const [signInFailure, setSignInFailure] = useState<SyncError | null>(null);
  const [busy, setBusy] = useState(false);
  // Bumped by signing in, to reconnect after an expired session.
  const [attempt, setAttempt] = useState(0);
  const active = useRef<CloudLink | null>(null);
  const uid = cloud?.uid ?? null;

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    /** The current claim on syncing; null when another tab has it. */
    let holding: symbol | null = null;
    let release: (() => void) | null = null;
    setLink({ status: "connecting", error: null });

    async function connect(): Promise<CloudLink | null> {
      try {
        const [{ restoredUser }, { openCloudLink }] = await Promise.all([
          loadFirebase(),
          loadCloud(),
        ]);
        const user = await restoredUser();
        if (cancelled) return null;
        if (user?.uid !== uid) {
          setLink({ status: "error", error: "session" });
          return null;
        }
        return openCloudLink({
          uid: user.uid,
          getCloud,
          setCloud,
          snapshot,
          merge,
          onStatus: (status, code) =>
            setLink({
              status,
              error:
                status !== "error"
                  ? null
                  : code === "permission-denied"
                    ? "denied"
                    : code === "unauthenticated"
                      ? "session"
                      : "unknown",
            }),
        });
      } catch {
        if (!cancelled) setLink({ status: "offline", error: null });
        return null;
      }
    }

    /** Runs until this tab is closed, replaced, or signed out. */
    async function run() {
      const claimed = (holding = Symbol());
      const opened = await connect();
      if (cancelled || holding !== claimed) {
        opened?.stop();
        return;
      }
      if (!opened) {
        holding = null; // try again the next time the tab is used
        return;
      }
      active.current = opened;
      await new Promise<void>((resolve) => (release = resolve));
    }

    function drop() {
      holding = null;
      active.current?.stop();
      active.current = null;
      release?.();
    }

    // One tab syncs; the others follow through `storage` events. The tab in use
    // takes over, since browsers freeze background ones.
    function claim() {
      if (holding || cancelled) return;
      if (!navigator.locks) {
        void run();
        return;
      }
      navigator.locks.request(LOCK, { steal: true }, run).catch(drop);
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") claim();
      else active.current?.flush();
    };
    claim();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", claim);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", claim);
      drop();
    };
  }, [uid, attempt, getCloud, setCloud, snapshot, merge]);

  useEffect(() => active.current?.schedulePush(), [data]);

  const signIn = useCallback(async () => {
    setBusy(true);
    setSignInFailure(null);
    try {
      const { signInWithGoogle } = await loadFirebase();
      const user = await signInWithGoogle();
      const email = user.email ?? "";
      // What's known about the cloud only holds for the same account.
      setCloud((prev) =>
        prev?.uid === user.uid ? prev : { uid: user.uid, email, cursor: 0, seen: {} }
      );
      setAttempt((n) => n + 1);
    } catch (e) {
      console.warn("Sign-in failed", e);
      setSignInFailure(signInError(e));
    } finally {
      setBusy(false);
    }
  }, [setCloud]);

  const signOut = useCallback(async () => {
    setSignInFailure(null);
    setBusy(true);
    try {
      // While still signed in: afterwards the database refuses the change.
      const current = getCloud();
      if (current && receivesPush()) {
        const { unregisterDevice } = await import("../lib/push");
        await unregisterDevice(current.uid);
      }
    } finally {
      setCloud(null);
      setBusy(false);
    }
    const { signOutOfGoogle } = await loadFirebase();
    await signOutOfGoogle();
  }, [getCloud, setCloud]);

  const prepare = useCallback(() => {
    loadFirebase().catch(() => {}); // offline; signing in will say so
  }, []);

  return {
    status: uid ? link.status : "off",
    error: signInFailure ?? (uid ? link.error : null),
    email: cloud?.email ?? null,
    uid,
    busy,
    prepare,
    signIn,
    signOut,
  };
}
