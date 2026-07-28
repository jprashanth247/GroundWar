import { initializeApp } from "firebase-admin/app";
import { FieldValue, Timestamp, getFirestore, type DocumentReference } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { area, featureCollection, intersect, union } from "@turf/turf";
import type { Feature, Polygon } from "geojson";
import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";
import * as logger from "firebase-functions/logger";

initializeApp();

const db = getFirestore();
const messaging = getMessaging();
const WAR_WINDOW_HOURS = 48;
const NIGHT_RUN_MULTIPLIER = 1.5;
const FORTRESS_MAX_LEVEL = 3;
const FORTRESS_INCREMENT_RUNS = 3;

type RunDoc = {
  runnerUID: string;
  runnerName: string;
  runnerColor: string;
  distanceKm: number;
  localStartedHour: number;
  monthKey: string;
  territoryPolygon: Feature<Polygon>;
  city?: string | null;
  country?: string | null;
};

type ZoneDoc = {
  ownerUID: string;
  ownerName: string;
  ownerColor: string;
  polygon: Feature<Polygon>;
  fortressLevel?: 0 | 1 | 2 | 3;
  ownRunCount?: number;
  zoneName?: string | null;
  monthKey: string;
  city?: string | null;
  country?: string | null;
};

type WarDoc = {
  challengerUID: string;
  challengerName: string;
  challengerColor: string;
  defenderUID: string;
  defenderName: string;
  defenderColor: string;
  disputedZone: Feature<Polygon>;
  startTime: Timestamp | string;
  endTime: Timestamp | string;
  challengerKm: number;
  defenderKm: number;
  fortressLevel?: 0 | 1 | 2 | 3;
  status: "active" | "resolved";
  winnerId?: string | null;
  participantUIDs?: string[];
};

export const onRunUpload = onDocumentCreated("runs/{runId}", async (event) => {
  const snapshot = event.data;

  if (!snapshot) {
    return;
  }

  const run = snapshot.data() as RunDoc;
  const runRef = snapshot.ref;
  const weightedKm = run.distanceKm * (isNightRun(run.localStartedHour) ? NIGHT_RUN_MULTIPLIER : 1);

  await addRunToActiveWars(run.runnerUID, weightedKm);

  const zonesSnapshot = await db.collection("zones").where("monthKey", "==", run.monthKey).get();
  let overlappedOwnZone = false;
  const createdWarIds: string[] = [];

  for (const zoneSnap of zonesSnapshot.docs) {
    const zone = zoneSnap.data() as ZoneDoc;
    const disputedZone = overlapPolygon(run.territoryPolygon, zone.polygon);

    if (!disputedZone) {
      continue;
    }

    if (zone.ownerUID === run.runnerUID) {
      overlappedOwnZone = true;
      await mergeOwnZone(zoneSnap.ref, zone, run.territoryPolygon);
      continue;
    }

    const warRef = await createWar(run, zone, disputedZone);
    createdWarIds.push(warRef.id);
  }

  if (!overlappedOwnZone) {
    await db.collection("zones").add({
      ownerUID: run.runnerUID,
      ownerName: run.runnerName,
      ownerColor: run.runnerColor,
      polygon: run.territoryPolygon,
      fortressLevel: 0,
      ownRunCount: 1,
      zoneName: null,
      createdAt: FieldValue.serverTimestamp(),
      lastRunAt: FieldValue.serverTimestamp(),
      monthKey: run.monthKey,
      areaKm2: areaKm2(run.territoryPolygon),
      city: run.city ?? null,
      country: run.country ?? null,
      atWar: createdWarIds.length > 0
    });
  }

  await runRef.set({ warsTriggered: createdWarIds, weightedWarKm: weightedKm }, { merge: true });
  logger.info("Run processed", { runId: snapshot.id, wars: createdWarIds.length });
});

export const resolveWar = onSchedule("every 5 minutes", async () => {
  const activeWars = await db.collection("wars").where("status", "==", "active").get();
  const now = Date.now();

  await Promise.all(
    activeWars.docs.map(async (warSnap) => {
      const war = warSnap.data() as WarDoc;
      const endTime = toMillis(war.endTime);

      if (endTime > now) {
        return;
      }

      const winnerId = war.challengerKm > war.defenderKm ? war.challengerUID : war.defenderUID;
      await warSnap.ref.set(
        {
          status: "resolved",
          winnerId,
          resolvedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      if (winnerId === war.challengerUID) {
        await db.collection("zones").add({
          ownerUID: war.challengerUID,
          ownerName: war.challengerName,
          ownerColor: war.challengerColor,
          polygon: war.disputedZone,
          fortressLevel: 0,
          ownRunCount: 1,
          zoneName: null,
          createdAt: FieldValue.serverTimestamp(),
          lastRunAt: FieldValue.serverTimestamp(),
          monthKey: currentMonthKey(),
          areaKm2: areaKm2(war.disputedZone),
          atWar: false
        });
      }

      await notifyUsers([war.challengerUID, war.defenderUID], {
        title: "War resolved",
        body: winnerId === war.defenderUID ? "The defender held the disputed zone." : "The challenger captured the disputed zone."
      });
    })
  );
});

export const monthlyReset = onSchedule(
  {
    schedule: "0 0 1 * *",
    timeZone: "UTC"
  },
  async () => {
    const monthKey = previousMonthKey();
    const zones = await db.collection("zones").get();
    const wars = await db.collection("wars").get();
    const leaderboard = await db.collection("leaderboard").doc(monthKey).collection("entries").get();
    const batch = db.batch();

    zones.docs.forEach((zoneSnap) => {
      batch.set(db.collection("history").doc(monthKey).collection("zones").doc(zoneSnap.id), zoneSnap.data());
      batch.delete(zoneSnap.ref);
    });

    wars.docs.forEach((warSnap) => {
      batch.set(db.collection("history").doc(monthKey).collection("wars").doc(warSnap.id), warSnap.data());
      batch.delete(warSnap.ref);
    });

    leaderboard.docs.forEach((entrySnap) => {
      batch.set(db.collection("history").doc(monthKey).collection("leaderboard").doc(entrySnap.id), entrySnap.data());
    });

    await batch.commit();

    await messaging.send({
      topic: "all-users",
      notification: {
        title: "Monthly reset",
        body: "The map has been wiped. New territory is live."
      }
    });
  }
);

export const onZoneCapture = onDocumentUpdated("zones/{zoneId}", async (event) => {
  const before = event.data?.before.data() as ZoneDoc | undefined;
  const after = event.data?.after.data() as ZoneDoc | undefined;

  if (!before || !after || before.ownerUID === after.ownerUID) {
    return;
  }

  await notifyUsers([before.ownerUID], {
    title: "Zone captured",
    body: `${after.ownerName} took one of your territories.`
  });
});

async function addRunToActiveWars(uid: string, weightedKm: number) {
  const snapshot = await db.collection("wars").where("participantUIDs", "array-contains", uid).where("status", "==", "active").get();

  await Promise.all(
    snapshot.docs.map((warSnap) => {
      const war = warSnap.data() as WarDoc;
      const field = war.challengerUID === uid ? "challengerKm" : "defenderKm";
      return warSnap.ref.update({ [field]: FieldValue.increment(weightedKm) });
    })
  );
}

async function mergeOwnZone(zoneRef: DocumentReference, zone: ZoneDoc, polygon: Feature<Polygon>) {
  const merged = union(featureCollection([zone.polygon, polygon]));
  const mergedPolygon = merged && merged.geometry.type === "Polygon" ? (merged as Feature<Polygon>) : zone.polygon;
  const nextRunCount = (zone.ownRunCount ?? 0) + 1;
  const shouldIncrementFortress = nextRunCount % FORTRESS_INCREMENT_RUNS === 0;
  const nextFortress = shouldIncrementFortress
    ? Math.min(FORTRESS_MAX_LEVEL, (zone.fortressLevel ?? 0) + 1)
    : zone.fortressLevel ?? 0;

  await zoneRef.set(
    {
      polygon: mergedPolygon,
      fortressLevel: nextFortress,
      ownRunCount: nextRunCount,
      areaKm2: areaKm2(mergedPolygon),
      lastRunAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );
}

async function createWar(run: RunDoc, zone: ZoneDoc, disputedZone: Feature<Polygon>) {
  const start = Timestamp.now();
  const end = Timestamp.fromMillis(start.toMillis() + WAR_WINDOW_HOURS * 60 * 60 * 1000);

  const warRef = await db.collection("wars").add({
    challengerUID: run.runnerUID,
    challengerName: run.runnerName,
    challengerColor: run.runnerColor,
    defenderUID: zone.ownerUID,
    defenderName: zone.ownerName,
    defenderColor: zone.ownerColor,
    disputedZone,
    startTime: start,
    endTime: end,
    challengerKm: 0,
    defenderKm: 0,
    fortressLevel: zone.fortressLevel ?? 0,
    status: "active",
    winnerId: null,
    participantUIDs: [run.runnerUID, zone.ownerUID],
    createdAt: FieldValue.serverTimestamp()
  });

  await notifyUsers([run.runnerUID, zone.ownerUID], {
    title: "War declared",
    body: `${run.runnerName} challenged ${zone.ownerName} for disputed ground.`
  });

  return warRef;
}

function overlapPolygon(a: Feature<Polygon>, b: Feature<Polygon>) {
  const overlap = intersect(featureCollection([a, b]));
  return overlap && overlap.geometry.type === "Polygon" ? (overlap as Feature<Polygon>) : null;
}

function areaKm2(polygon: Feature<Polygon>) {
  return area(polygon) / 1_000_000;
}

function isNightRun(localHour: number) {
  return localHour >= 21 || localHour < 5;
}

function currentMonthKey(date = new Date()) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function previousMonthKey() {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - 1);
  return currentMonthKey(date);
}

function toMillis(value: Timestamp | string) {
  return typeof value === "string" ? new Date(value).getTime() : value.toMillis();
}

async function notifyUsers(uids: string[], notification: { title: string; body: string }) {
  const users = await Promise.all(uids.map((uid) => db.collection("users").doc(uid).get()));
  const tokens = users.flatMap((user) => {
    const data = user.data() as { fcmTokens?: string[] } | undefined;
    return data?.fcmTokens ?? [];
  });

  if (tokens.length === 0) {
    return;
  }

  await messaging.sendEachForMulticast({
    tokens,
    notification
  });
}
