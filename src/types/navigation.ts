import type { RunSummary, Zone } from "./domain";

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  PostRunSummary: { summary: RunSummary };
  ZoneDetails: { zone: Zone };
  Settings: undefined;
  Clan: undefined;
};

export type TabParamList = {
  Map: undefined;
  Run: undefined;
  Wars: undefined;
  Leaderboard: undefined;
  Profile: undefined;
};
