import { deleteDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { STORAGE_KEYS } from "./constants";
import { app, db } from "./firebase";
import { activeRegistration } from "./notify";

/**
 * Registers this device for notifications that arrive with the app closed, at
 * users/{uid}/devices/{id}. notifier/send.ts reads them from there.
 */

/** Long enough for a slow connection, short enough not to hold up signing out. */
const CLEANUP_TIMEOUT_MS = 3000;

/** False when this browser can't receive push. Safe to repeat: it refreshes
 *  the token, which browsers rotate now and then. */
export async function registerDevice(uid: string): Promise<boolean> {
  const registration = await activeRegistration();
  if (!registration || !(await isSupported())) return false;
  const token = await getToken(getMessaging(app), {
    serviceWorkerRegistration: registration,
  });
  const id = localStorage.getItem(STORAGE_KEYS.pushDevice) ?? crypto.randomUUID();
  await setDoc(doc(db, "users", uid, "devices", id), { token, at: serverTimestamp() });
  localStorage.setItem(STORAGE_KEYS.pushDevice, id);
  return true;
}

/** Must run while still signed in. Dropping the subscription comes first, so
 *  notifications stop even if the cloud can't be reached. */
export async function unregisterDevice(uid: string): Promise<void> {
  const id = localStorage.getItem(STORAGE_KEYS.pushDevice);
  if (!id) return;
  localStorage.removeItem(STORAGE_KEYS.pushDevice);
  try {
    const registration = await activeRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    await subscription?.unsubscribe();
    await Promise.race([
      deleteDoc(doc(db, "users", uid, "devices", id)),
      new Promise((resolve) => setTimeout(resolve, CLEANUP_TIMEOUT_MS)),
    ]);
  } catch (e) {
    console.warn("Removing this device from notifications failed", e);
  }
}
