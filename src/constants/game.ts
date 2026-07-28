export const TERRITORY_BUFFER_METERS = 30;
export const WAR_WINDOW_HOURS = 48;
export const NIGHT_RUN_MULTIPLIER = 1.5;
export const FORTRESS_MAX_LEVEL = 3;
export const FORTRESS_INCREMENT_RUNS = 3;

export const rankBands = [
  { title: "Nomad", minKm2: 0 },
  { title: "Settler", minKm2: 1 },
  { title: "Raider", minKm2: 5 },
  { title: "Warlord", minKm2: 15 },
  { title: "Conqueror", minKm2: 40 },
  { title: "Emperor", minKm2: 100 }
] as const;

export const achievementCatalog = [
  {
    id: "first-blood",
    name: "First Blood",
    description: "Win your first war"
  },
  {
    id: "landlord",
    name: "Landlord",
    description: "Hold 10 zones simultaneously"
  },
  {
    id: "night-owl",
    name: "Night Owl",
    description: "Log 5 night runs"
  },
  {
    id: "fortress-builder",
    name: "Fortress Builder",
    description: "Reach fortress level 3 on any zone"
  },
  {
    id: "untouchable",
    name: "Untouchable",
    description: "Defend 5 wars without losing"
  }
] as const;
