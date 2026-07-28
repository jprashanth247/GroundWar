import { area, bbox, buffer, featureCollection, intersect, length, lineString, polygon, union } from "@turf/turf";
import type { Feature, Polygon } from "geojson";

import { TERRITORY_BUFFER_METERS } from "@/constants/game";
import type { LatLng, RunPoint } from "@/types/domain";

export function uidToColor(uid: string) {
  const palette = ["#00D4FF", "#00FF88", "#FF2D55", "#FFD166", "#7C5CFF", "#F97316", "#14B8A6", "#E879F9"];
  let hash = 0;

  for (let i = 0; i < uid.length; i += 1) {
    hash = uid.charCodeAt(i) + ((hash << 5) - hash);
  }

  return palette[Math.abs(hash) % palette.length] ?? palette[0]!;
}

export function toTurfCoordinates(points: LatLng[]) {
  return points.map((point) => [point.longitude, point.latitude]);
}

export function toMapCoordinates(feature: Feature<Polygon>): LatLng[] {
  const ring = feature.geometry.coordinates[0] ?? [];
  return ring.map((coordinate) => ({
    longitude: coordinate[0] ?? 0,
    latitude: coordinate[1] ?? 0
  }));
}

export function pathToBufferedPolygon(points: LatLng[], bufferMeters = TERRITORY_BUFFER_METERS): Feature<Polygon> {
  if (points.length < 2) {
    const point = points[0] ?? { latitude: 0, longitude: 0 };
    return squareAroundPoint(point, bufferMeters);
  }

  const line = lineString(toTurfCoordinates(points));
  const buffered = buffer(line, bufferMeters, { units: "meters" });

  if (!buffered || buffered.geometry.type !== "Polygon") {
    return squareAroundPoint(points[0]!, bufferMeters);
  }

  return buffered as Feature<Polygon>;
}

export function overlapPolygon(a: Feature<Polygon>, b: Feature<Polygon>) {
  const overlap = intersect(featureCollection([a, b]));
  return overlap && overlap.geometry.type === "Polygon" ? (overlap as Feature<Polygon>) : null;
}

export function mergePolygons(a: Feature<Polygon>, b: Feature<Polygon>) {
  const merged = union(featureCollection([a, b]));
  return merged && merged.geometry.type === "Polygon" ? (merged as Feature<Polygon>) : a;
}

export function areaKm2(feature: Feature<Polygon>) {
  return area(feature) / 1_000_000;
}

export function pathDistanceKm(points: LatLng[]) {
  if (points.length < 2) {
    return 0;
  }

  return length(lineString(toTurfCoordinates(points)), { units: "kilometers" });
}

export function runBounds(points: LatLng[]) {
  if (points.length === 0) {
    return null;
  }

  const [west, south, east, north] = bbox(lineString(toTurfCoordinates(points)));
  return {
    west,
    south,
    east,
    north
  };
}

export function simplifyForPrivacy(points: RunPoint[]) {
  if (points.length <= 4) {
    return points;
  }

  return points.filter((_, index) => index % 3 === 0 || index === points.length - 1);
}

function squareAroundPoint(point: LatLng, bufferMeters: number): Feature<Polygon> {
  const latDelta = bufferMeters / 111_320;
  const lngDelta = bufferMeters / (111_320 * Math.cos((point.latitude * Math.PI) / 180));

  return polygon([
    [
      [point.longitude - lngDelta, point.latitude - latDelta],
      [point.longitude + lngDelta, point.latitude - latDelta],
      [point.longitude + lngDelta, point.latitude + latDelta],
      [point.longitude - lngDelta, point.latitude + latDelta],
      [point.longitude - lngDelta, point.latitude - latDelta]
    ]
  ]) as Feature<Polygon>;
}
