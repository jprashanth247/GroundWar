import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

import { auth, db } from "./config";
import type { AppUser } from "@/types/domain";
import { uidToColor } from "@/utils/geo";

export function subscribeAuth(callback: (user: User | null) => void) {
  if (!auth) {
    callback(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, callback);
}

export async function signInWithEmail(email: string, password: string) {
  assertAuth();
  const credential = await signInWithEmailAndPassword(auth!, email, password);
  return credential.user;
}

export async function registerWithEmail(email: string, password: string, username: string) {
  assertAuth();
  const credential = await createUserWithEmailAndPassword(auth!, email, password);
  await updateProfile(credential.user, { displayName: username });
  await upsertUserProfile(credential.user.uid, {
    username,
    email,
    avatarEmoji: username.slice(0, 1).toUpperCase(),
    color: uidToColor(credential.user.uid)
  });
  return credential.user;
}

export async function signInWithGoogleIdToken(idToken: string) {
  assertAuth();
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth!, credential);

  await upsertUserProfile(result.user.uid, {
    username: result.user.displayName ?? "Runner",
    email: result.user.email ?? undefined,
    avatarEmoji: result.user.displayName?.slice(0, 1).toUpperCase() ?? "R",
    color: uidToColor(result.user.uid)
  });

  return result.user;
}

export async function signOutUser() {
  assertAuth();
  await signOut(auth!);
}

export async function loadUserProfile(uid: string): Promise<AppUser | null> {
  if (!db) {
    return null;
  }

  const snapshot = await getDoc(doc(db, "users", uid));
  return snapshot.exists() ? ({ uid, ...snapshot.data() } as AppUser) : null;
}

export async function upsertUserProfile(
  uid: string,
  profile: Pick<AppUser, "username" | "avatarEmoji" | "color"> & Pick<Partial<AppUser>, "email" | "clanId" | "rankTitle">
) {
  if (!db) {
    return;
  }

  await setDoc(
    doc(db, "users", uid),
    {
      username: profile.username,
      email: profile.email ?? null,
      avatarEmoji: profile.avatarEmoji,
      color: profile.color,
      clanId: profile.clanId ?? null,
      rankTitle: profile.rankTitle ?? "Nomad",
      stats: {
        totalKmRun: 0,
        zonesHeld: 0,
        warsWon: 0,
        warsLost: 0,
        currentStreak: 0,
        largestSingleZoneKm2: 0,
        territoryKm2Month: 0
      },
      achievements: [],
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

function assertAuth() {
  if (!auth) {
    throw new Error("Firebase Auth is not configured. Fill .env from .env.example first.");
  }
}
