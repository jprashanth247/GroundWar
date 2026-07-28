import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe
} from "firebase/firestore";

import { db } from "./config";
import type { LeaderboardEntry, RunUpload, War, Zone } from "@/types/domain";
import { getMonthKey } from "@/utils/date";

export function subscribeZones(callback: (zones: Zone[]) => void): Unsubscribe {
  if (!db) {
    return () => undefined;
  }

  const zonesQuery = query(collection(db, "zones"), where("monthKey", "==", getMonthKey()), orderBy("lastRunAt", "desc"));

  return onSnapshot(zonesQuery, (snapshot) => {
    callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Zone));
  });
}

export function subscribeUserWars(uid: string, callback: (wars: War[]) => void): Unsubscribe {
  if (!db) {
    return () => undefined;
  }

  const activeWarsQuery = query(collection(db, "wars"), where("participantUIDs", "array-contains", uid), orderBy("endTime", "asc"));

  return onSnapshot(activeWarsQuery, (snapshot) => {
    callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as War));
  });
}

export function subscribeLeaderboard(monthKey: string, callback: (entries: LeaderboardEntry[]) => void): Unsubscribe {
  if (!db) {
    return () => undefined;
  }

  const entriesQuery = query(
    collection(db, "leaderboard", monthKey, "entries"),
    orderBy("territoryKm2", "desc"),
    orderBy("warsWon", "desc"),
    orderBy("totalKmRun", "desc"),
    limit(100)
  );

  return onSnapshot(entriesQuery, (snapshot) => {
    callback(snapshot.docs.map((item) => ({ uid: item.id, ...item.data() }) as LeaderboardEntry));
  });
}

export async function saveRunUpload(run: RunUpload) {
  if (!db) {
    return null;
  }

  const ref = await addDoc(collection(db, "runs"), {
    ...run,
    createdAt: serverTimestamp()
  });

  return ref.id;
}

export async function declareWar(challengerUID: string, defenderUID: string, zone: Zone) {
  if (!db) {
    return null;
  }

  const ref = doc(collection(db, "wars"));
  const now = new Date();
  const end = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  const war: Omit<War, "id"> & { participantUIDs: string[] } = {
    challengerUID,
    challengerName: "",
    challengerColor: "",
    defenderUID,
    defenderName: zone.ownerName,
    defenderColor: zone.ownerColor,
    disputedZone: zone.polygon,
    startTime: now.toISOString(),
    endTime: end.toISOString(),
    challengerKm: 0,
    defenderKm: 0,
    fortressLevel: zone.fortressLevel,
    status: "active",
    winnerId: null,
    participantUIDs: [challengerUID, defenderUID]
  };

  await setDoc(ref, war);
  await updateDoc(doc(db, "zones", zone.id), { atWar: true });
  return ref.id;
}

export async function loadZoneSnapshot() {
  if (!db) {
    return [];
  }

  const snapshot = await getDocs(query(collection(db, "zones"), where("monthKey", "==", getMonthKey())));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Zone);
}

export async function savePushToken(uid: string, token: string) {
  if (!db) {
    return;
  }

  await setDoc(
    doc(db, "users", uid),
    {
      fcmTokens: arrayUnion(token)
    },
    { merge: true }
  );
}
