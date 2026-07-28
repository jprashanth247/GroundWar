import type { Feature, Polygon } from "geojson";

export type LatLng = {
  latitude: number;
  longitude: number;
};

export type RankTitle = "Nomad" | "Settler" | "Raider" | "Warlord" | "Conqueror" | "Emperor";

export type AppUser = {
  uid: string;
  username: string;
  email?: string;
  avatarEmoji: string;
  avatarUrl?: string;
  color: string;
  clanId?: string | null;
  clanName?: string | null;
  clanColor?: string | null;
  useClanColor?: boolean;
  rankTitle: RankTitle;
  city?: string | null;
  country?: string | null;
  stats: {
    totalKmRun: number;
    zonesHeld: number;
    warsWon: number;
    warsLost: number;
    largestSingleZoneKm2: number;
    currentStreak: number;
    territoryKm2Month: number;
  };
  achievements: string[];
  fcmTokens?: string[];
};

export type Zone = {
  id: string;
  ownerUID: string;
  ownerName: string;
  ownerColor: string;
  polygon: Feature<Polygon>;
  fortressLevel: 0 | 1 | 2 | 3;
  ownRunCount: number;
  zoneName: string | null;
  createdAt: string;
  lastRunAt: string;
  monthKey: string;
  areaKm2: number;
  city?: string | null;
  country?: string | null;
  atWar?: boolean;
};

export type WarStatus = "active" | "resolved";

export type War = {
  id: string;
  challengerUID: string;
  challengerName: string;
  challengerColor: string;
  defenderUID: string;
  defenderName: string;
  defenderColor: string;
  disputedZone: Feature<Polygon>;
  startTime: string;
  endTime: string;
  challengerKm: number;
  defenderKm: number;
  fortressLevel: 0 | 1 | 2 | 3;
  status: WarStatus;
  winnerId: string | null;
  clanWar?: boolean;
};

export type RunPoint = LatLng & {
  timestamp: number;
  speedMps?: number | null;
};

export type RunUpload = {
  id: string;
  runnerUID: string;
  runnerName: string;
  runnerColor: string;
  path: RunPoint[];
  distanceKm: number;
  durationSeconds: number;
  startedAt: string;
  endedAt: string;
  localStartedHour: number;
  territoryPolygon: Feature<Polygon>;
  monthKey: string;
  fuzzyMode: boolean;
};

export type RunSummary = {
  run: RunUpload;
  zonesCaptured: number;
  warsTriggered: number;
  xpGained: number;
};

export type LeaderboardScope = "global" | "country" | "city" | "friends";

export type LeaderboardEntry = {
  uid: string;
  username: string;
  avatarEmoji: string;
  color: string;
  territoryKm2: number;
  warsWon: number;
  totalKmRun: number;
  rank: number;
  previousRank?: number;
  scope: LeaderboardScope;
};

export type Clan = {
  id: string;
  name: string;
  color: string;
  ownerUID: string;
  memberUIDs: string[];
  territoryKm2: number;
};

export type UnitPreference = "km" | "miles";
export type MapStylePreference = "standard" | "satellite" | "dark";

export type SettingsState = {
  units: UnitPreference;
  mapStyle: MapStylePreference;
  notifications: {
    warEvents: boolean;
    milestones: boolean;
    countdowns: boolean;
  };
  privacy: {
    fuzzyMode: boolean;
  };
  health: {
    appleHealthLinked: boolean;
    googleFitLinked: boolean;
  };
};
