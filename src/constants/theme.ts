import type { TextStyle } from "react-native";

export const colors = {
  background: "#050810",
  surface: "#0B1020",
  surfaceAlt: "#111827",
  border: "#233149",
  text: "#F7FAFF",
  textMuted: "#9AA8C7",
  accent: "#00D4FF",
  war: "#FF2D55",
  conquest: "#00FF88",
  gold: "#FFD166",
  silver: "#C8D2E0",
  bronze: "#D99058",
  black: "#000000",
  white: "#FFFFFF"
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  pill: 999
};

export const typography: Record<"display" | "headline" | "body" | "label", TextStyle> = {
  display: {
    fontFamily: "SpaceGrotesk_700Bold",
    letterSpacing: 0
  },
  headline: {
    fontFamily: "SpaceGrotesk_600SemiBold",
    letterSpacing: 0
  },
  body: {
    fontFamily: "Inter_400Regular",
    letterSpacing: 0
  },
  label: {
    fontFamily: "Inter_700Bold",
    letterSpacing: 0
  }
};

export const mapDarkStyle = [
  { elementType: "geometry", stylers: [{ color: "#101724" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9AA8C7" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#050810" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#324259" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1C2638" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#07111E" }] }
];
