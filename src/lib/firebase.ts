import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider,
  connectAuthEmulator,
  getAuth,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

/**
 * Loaded on demand (see `useCloudSync`), so people who don't sync never run it.
 *
 * These values identify the project; they aren't secrets and ship in every
 * Firebase web app. What protects the data is the project's Firestore rules.
 */
export const app = initializeApp({
  apiKey: "AIzaSyCYe6LImRyDJyblisBfxmfpLgnwj6ZBbEU",
  authDomain: "expense-toolkit.firebaseapp.com",
  projectId: "expense-toolkit",
  storageBucket: "expense-toolkit.firebasestorage.app",
  messagingSenderId: "132695527526",
  appId: "1:132695527526:web:edf9ec346fa880d0469da7",
});

export const auth = getAuth(app);
/** No persistent Firestore cache: localStorage already holds the full state. */
export const db = getFirestore(app);

/** Dev only: `VITE_FIREBASE_EMULATOR=1 npm run dev` uses local emulators. */
const emulated = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATOR === "1";
if (emulated) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

export async function signInWithGoogle(): Promise<User> {
  if (emulated) {
    // The emulator accepts an unsigned token, avoiding Google's real popup.
    const email = localStorage.getItem("emulator-email") ?? "me@example.com";
    const token = JSON.stringify({ sub: email, email, email_verified: true });
    return (await signInWithCredential(auth, GoogleAuthProvider.credential(token))).user;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return (await signInWithPopup(auth, provider)).user;
}

export function signOutOfGoogle(): Promise<void> {
  return signOut(auth);
}

/** The signed-in user once the stored session has been restored. */
export async function restoredUser(): Promise<User | null> {
  await auth.authStateReady();
  return auth.currentUser;
}
