import type { AppUser, Clan, LeaderboardEntry, War, Zone } from "@/types/domain";
import { getMonthKey } from "@/utils/date";
import { areaKm2, uidToColor } from "@/utils/geo";

const monthKey = getMonthKey();
const now = new Date();
const inThirtyHours = new Date(now.getTime() + 30 * 60 * 60 * 1000);
const inTwelveHours = new Date(now.getTime() + 12 * 60 * 60 * 1000);

export const demoUser: AppUser = {
  uid: "demo-runner",
  username: "Astra",
  email: "runner@groundwar.app",
  avatarEmoji: "A",
  color: uidToColor("demo-runner"),
  clanId: "blue-hour",
  clanName: "Blue Hour",
  clanColor: "#00D4FF",
  useClanColor: false,
  rankTitle: "Raider",
  city: "San Francisco",
  country: "US",
  stats: {
    totalKmRun: 184.6,
    zonesHeld: 8,
    warsWon: 6,
    warsLost: 2,
    largestSingleZoneKm2: 0.42,
    currentStreak: 5,
    territoryKm2Month: 2.86
  },
  achievements: ["first-blood", "night-owl"]
};

export const demoZones: Zone[] = [
  makeZone({
    id: "zone-embarcadero",
    ownerUID: "demo-runner",
    ownerName: "Astra",
    ownerColor: demoUser.color,
    fortressLevel: 2,
    ownRunCount: 7,
    zoneName: "Pier Line",
    coordinates: [
      [-122.4038, 37.7952],
      [-122.3983, 37.7934],
      [-122.3968, 37.7889],
      [-122.4022, 37.7879],
      [-122.4062, 37.7907],
      [-122.4038, 37.7952]
    ],
    atWar: true
  }),
  makeZone({
    id: "zone-dogpatch",
    ownerUID: "rival-01",
    ownerName: "Volt",
    ownerColor: uidToColor("rival-01"),
    fortressLevel: 1,
    ownRunCount: 4,
    zoneName: "Crane Yard",
    coordinates: [
      [-122.3925, 37.7663],
      [-122.3865, 37.7649],
      [-122.3858, 37.7601],
      [-122.3918, 37.7589],
      [-122.3955, 37.7625],
      [-122.3925, 37.7663]
    ],
    atWar: false
  }),
  makeZone({
    id: "zone-panhandle",
    ownerUID: "rival-02",
    ownerName: "Mika",
    ownerColor: uidToColor("rival-02"),
    fortressLevel: 3,
    ownRunCount: 11,
    zoneName: "Oak Bastion",
    coordinates: [
      [-122.4532, 37.7731],
      [-122.4442, 37.7726],
      [-122.4435, 37.7697],
      [-122.4528, 37.7695],
      [-122.4532, 37.7731]
    ],
    atWar: false
  })
];

export const demoWars: War[] = [
  {
    id: "war-pier-line",
    challengerUID: "rival-01",
    challengerName: "Volt",
    challengerColor: uidToColor("rival-01"),
    defenderUID: "demo-runner",
    defenderName: "Astra",
    defenderColor: demoUser.color,
    disputedZone: demoZones[0]!.polygon,
    startTime: now.toISOString(),
    endTime: inThirtyHours.toISOString(),
    challengerKm: 12.4,
    defenderKm: 14.9,
    fortressLevel: 2,
    status: "active",
    winnerId: null
  },
  {
    id: "war-crane-yard",
    challengerUID: "demo-runner",
    challengerName: "Astra",
    challengerColor: demoUser.color,
    defenderUID: "rival-01",
    defenderName: "Volt",
    defenderColor: uidToColor("rival-01"),
    disputedZone: demoZones[1]!.polygon,
    startTime: now.toISOString(),
    endTime: inTwelveHours.toISOString(),
    challengerKm: 8.6,
    defenderKm: 6.2,
    fortressLevel: 1,
    status: "active",
    winnerId: null
  }
];

export const demoLeaderboard: LeaderboardEntry[] = [
  {
    uid: "rival-02",
    username: "Mika",
    avatarEmoji: "M",
    color: uidToColor("rival-02"),
    territoryKm2: 4.92,
    warsWon: 9,
    totalKmRun: 231.4,
    rank: 1,
    previousRank: 2,
    scope: "global"
  },
  {
    uid: "demo-runner",
    username: "Astra",
    avatarEmoji: "A",
    color: demoUser.color,
    territoryKm2: 2.86,
    warsWon: 6,
    totalKmRun: 184.6,
    rank: 2,
    previousRank: 4,
    scope: "global"
  },
  {
    uid: "rival-01",
    username: "Volt",
    avatarEmoji: "V",
    color: uidToColor("rival-01"),
    territoryKm2: 2.34,
    warsWon: 4,
    totalKmRun: 178.2,
    rank: 3,
    previousRank: 1,
    scope: "global"
  },
  {
    uid: "rival-03",
    username: "Nox",
    avatarEmoji: "N",
    color: uidToColor("rival-03"),
    territoryKm2: 1.92,
    warsWon: 3,
    totalKmRun: 126.1,
    rank: 4,
    previousRank: 3,
    scope: "global"
  },
  {
    uid: "rival-04",
    username: "Juno",
    avatarEmoji: "J",
    color: uidToColor("rival-04"),
    territoryKm2: 1.41,
    warsWon: 2,
    totalKmRun: 101.8,
    rank: 5,
    previousRank: 7,
    scope: "global"
  }
];

export const demoClan: Clan = {
  id: "blue-hour",
  name: "Blue Hour",
  color: "#00D4FF",
  ownerUID: "demo-runner",
  memberUIDs: ["demo-runner", "rival-03", "rival-04"],
  territoryKm2: 5.23
};

function makeZone(input: {
  id: string;
  ownerUID: string;
  ownerName: string;
  ownerColor: string;
  fortressLevel: 0 | 1 | 2 | 3;
  ownRunCount: number;
  zoneName: string | null;
  coordinates: number[][];
  atWar: boolean;
}): Zone {
  const polygon = {
    type: "Feature",
    properties: {},
    geometry: {
      type: "Polygon",
      coordinates: [input.coordinates]
    }
  } as Zone["polygon"];

  return {
    id: input.id,
    ownerUID: input.ownerUID,
    ownerName: input.ownerName,
    ownerColor: input.ownerColor,
    polygon,
    fortressLevel: input.fortressLevel,
    ownRunCount: input.ownRunCount,
    zoneName: input.zoneName,
    createdAt: now.toISOString(),
    lastRunAt: now.toISOString(),
    monthKey,
    areaKm2: areaKm2(polygon),
    city: "San Francisco",
    country: "US",
    atWar: input.atWar
  };
}
