import { useEffect, useRef, useState } from "react";
import { receivesPush } from "../lib/notify";
import type { SyncStatus } from "./useCloudSync";

/**
 * Whether notifications reach this device while the app is closed:
 * "off" (not wanted), "needsSync" (not signed in), "pending", "on", "failed".
 */
export type PushStatus = "off" | "needsSync" | "pending" | "on" | "failed";

interface Args {
  /** Notifications are turned on and allowed on this device. */
  wanted: boolean;
  uid: string | null;
  syncStatus: SyncStatus;
}

/** Keeps this device's push registration matching the notification setting. */
export function usePush({ wanted, uid, syncStatus }: Args): PushStatus {
  const [result, setResult] = useState<"pending" | "on" | "failed">("pending");
  const done = useRef<string | null>(null);
  const connected = syncStatus === "synced";

  useEffect(() => {
    if (!uid) {
      done.current = null;
      return;
    }
    if (!connected) return;
    // Once per session and setting; going on- and offline doesn't repeat it.
    const key = `${uid}:${wanted}`;
    if (done.current === key || (!wanted && !receivesPush())) return;
    done.current = key;
    setResult("pending");
    import("../lib/push")
      .then(async ({ registerDevice, unregisterDevice }) => {
        if (wanted) setResult((await registerDevice(uid)) ? "on" : "failed");
        else await unregisterDevice(uid);
      })
      .catch((e) => {
        console.warn("Push registration failed", e);
        setResult("failed");
      });
  }, [wanted, uid, connected]);

  if (!wanted) return "off";
  return uid ? result : "needsSync";
}
