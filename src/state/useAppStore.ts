import { create } from "zustand";

import { demoClan, demoLeaderboard, demoUser, demoWars, demoZones } from "@/constants/mockData";
import type {
  AppUser,
  Clan,
  LeaderboardEntry,
  LeaderboardScope,
  RunPoint,
  SettingsState,
  War,
  Zone
} from "@/types/domain";
import { pathDistanceKm } from "@/utils/geo";

type RunState = {
  isTracking: boolean;
  startedAt: number | null;
  points: RunPoint[];
  distanceKm: number;
};

type AppStore = {
  user: AppUser | null;
  zones: Zone[];
  wars: War[];
  leaderboard: LeaderboardEntry[];
  clan: Clan | null;
  selectedZone: Zone | null;
  map: {
    myZonesOnly: boolean;
    viewportHolderLimit: number;
  };
  run: RunState;
  settings: SettingsState;
  setUser: (user: AppUser | null) => void;
  setClan: (clan: Clan | null) => void;
  setSelectedZone: (zone: Zone | null) => void;
  setMyZonesOnly: (enabled: boolean) => void;
  setLeaderboardScope: (scope: LeaderboardScope) => void;
  addZone: (zone: Zone) => void;
  updateZone: (zoneId: string, updates: Partial<Zone>) => void;
  upsertWar: (war: War) => void;
  updateSettings: (updates: Partial<SettingsState>) => void;
  startRun: () => void;
  appendRunPoint: (point: RunPoint) => void;
  stopRun: () => RunState;
  resetRun: () => void;
};

const initialRun: RunState = {
  isTracking: false,
  startedAt: null,
  points: [],
  distanceKm: 0
};

export const useAppStore = create<AppStore>((set, get) => ({
  user: demoUser,
  zones: demoZones,
  wars: demoWars,
  leaderboard: demoLeaderboard,
  clan: demoClan,
  selectedZone: null,
  map: {
    myZonesOnly: false,
    viewportHolderLimit: 5
  },
  run: initialRun,
  settings: {
    units: "km",
    mapStyle: "dark",
    notifications: {
      warEvents: true,
      milestones: true,
      countdowns: true
    },
    privacy: {
      fuzzyMode: false
    },
    health: {
      appleHealthLinked: false,
      googleFitLinked: false
    }
  },
  setUser: (user) => set({ user }),
  setClan: (clan) => set({ clan }),
  setSelectedZone: (selectedZone) => set({ selectedZone }),
  setMyZonesOnly: (enabled) => set((state) => ({ map: { ...state.map, myZonesOnly: enabled } })),
  setLeaderboardScope: (scope) =>
    set((state) => ({
      leaderboard: state.leaderboard.map((entry) => ({ ...entry, scope }))
    })),
  addZone: (zone) => set((state) => ({ zones: [zone, ...state.zones] })),
  updateZone: (zoneId, updates) =>
    set((state) => ({
      zones: state.zones.map((zone) => (zone.id === zoneId ? { ...zone, ...updates } : zone))
    })),
  upsertWar: (war) =>
    set((state) => ({
      wars: state.wars.some((item) => item.id === war.id)
        ? state.wars.map((item) => (item.id === war.id ? war : item))
        : [war, ...state.wars]
    })),
  updateSettings: (updates) =>
    set((state) => ({
      settings: {
        ...state.settings,
        ...updates,
        notifications: {
          ...state.settings.notifications,
          ...updates.notifications
        },
        privacy: {
          ...state.settings.privacy,
          ...updates.privacy
        },
        health: {
          ...state.settings.health,
          ...updates.health
        }
      }
    })),
  startRun: () =>
    set({
      run: {
        ...initialRun,
        isTracking: true,
        startedAt: Date.now()
      }
    }),
  appendRunPoint: (point) =>
    set((state) => {
      const points = [...state.run.points, point];

      return {
        run: {
          ...state.run,
          points,
          distanceKm: pathDistanceKm(points)
        }
      };
    }),
  stopRun: () => {
    const currentRun = get().run;
    set({ run: { ...currentRun, isTracking: false } });
    return currentRun;
  },
  resetRun: () => set({ run: initialRun })
}));
