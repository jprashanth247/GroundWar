import type { UnitPreference } from "@/types/domain";

export function formatDistance(km: number, units: UnitPreference) {
  if (units === "miles") {
    return `${(km * 0.621371).toFixed(2)} mi`;
  }

  return `${km.toFixed(2)} km`;
}

export function formatArea(km2: number, units: UnitPreference) {
  if (units === "miles") {
    return `${(km2 * 0.386102).toFixed(2)} mi2`;
  }

  return `${km2.toFixed(2)} km2`;
}

export function formatPace(distanceKm: number, seconds: number, units: UnitPreference) {
  if (distanceKm <= 0 || seconds <= 0) {
    return "--";
  }

  const distance = units === "miles" ? distanceKm * 0.621371 : distanceKm;
  const minutesPerUnit = seconds / 60 / distance;
  const minutes = Math.floor(minutesPerUnit);
  const remainingSeconds = Math.round((minutesPerUnit - minutes) * 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")} /${units === "miles" ? "mi" : "km"}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
