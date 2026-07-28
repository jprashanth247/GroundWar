import type { Feature, Polygon } from "geojson";

import { WAR_WINDOW_HOURS } from "@/constants/game";
import type { AppUser, RunPoint, RunSummary, RunUpload, War, Zone } from "@/types/domain";
import { getMonthKey, isNightRun } from "@/utils/date";
import { areaKm2, overlapPolygon, pathDistanceKm, pathToBufferedPolygon, simplifyForPrivacy } from "@/utils/geo";

export function createRunUpload(params: {
  user: AppUser;
  points: RunPoint[];
  startedAt: number;
  endedAt: number;
  fuzzyMode: boolean;
}): RunUpload {
  const displayPoints = params.fuzzyMode ? simplifyForPrivacy(params.points) : params.points;
  const polygon = pathToBufferedPolygon(displayPoints);
  const started = new Date(params.startedAt);
  const ended = new Date(params.endedAt);

  return {
    id: `${params.user.uid}-${params.endedAt}`,
    runnerUID: params.user.uid,
    runnerName: params.user.username,
    runnerColor: params.user.useClanColor && params.user.clanColor ? params.user.clanColor : params.user.color,
    path: displayPoints,
    distanceKm: pathDistanceKm(params.points),
    durationSeconds: Math.max(1, Math.floor((params.endedAt - params.startedAt) / 1000)),
    startedAt: started.toISOString(),
    endedAt: ended.toISOString(),
    localStartedHour: started.getHours(),
    territoryPolygon: polygon,
    monthKey: getMonthKey(ended),
    fuzzyMode: params.fuzzyMode
  };
}

export function summarizeLocalCapture(run: RunUpload, zones: Zone[], currentUserId: string): RunSummary {
  const overlaps = zones
    .map((zone) => ({ zone, overlap: overlapPolygon(run.territoryPolygon, zone.polygon) }))
    .filter((item): item is { zone: Zone; overlap: Feature<Polygon> } => Boolean(item.overlap));

  const warsTriggered = overlaps.filter((item) => item.zone.ownerUID !== currentUserId).length;
  const ownMerges = overlaps.filter((item) => item.zone.ownerUID === currentUserId).length;
  const capturedArea = areaKm2(run.territoryPolygon);
  const nightBonus = isNightRun(run.localStartedHour) ? 1.5 : 1;

  return {
    run,
    zonesCaptured: Math.max(1, ownMerges + 1),
    warsTriggered,
    xpGained: Math.round((run.distanceKm * 60 + capturedArea * 500 + warsTriggered * 125) * nightBonus)
  };
}

export function createWarFromOverlap(params: {
  challenger: AppUser;
  defenderZone: Zone;
  disputedZone: Feature<Polygon>;
}): War {
  const now = new Date();
  const end = new Date(now.getTime() + WAR_WINDOW_HOURS * 60 * 60 * 1000);

  return {
    id: `${params.challenger.uid}-${params.defenderZone.id}-${now.getTime()}`,
    challengerUID: params.challenger.uid,
    challengerName: params.challenger.username,
    challengerColor: params.challenger.color,
    defenderUID: params.defenderZone.ownerUID,
    defenderName: params.defenderZone.ownerName,
    defenderColor: params.defenderZone.ownerColor,
    disputedZone: params.disputedZone,
    startTime: now.toISOString(),
    endTime: end.toISOString(),
    challengerKm: 0,
    defenderKm: 0,
    fortressLevel: params.defenderZone.fortressLevel,
    status: "active",
    winnerId: null
  };
}
