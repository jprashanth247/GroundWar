# GroundWar

GroundWar is an Expo + React Native GPS running game where routes become conquered map territory, overlaps trigger wars, and monthly resets keep the map fresh.

## What is included

- Expo managed workflow with TypeScript.
- React Navigation bottom tabs: Map, Run, Wars, Leaderboard, Profile.
- React Native Maps territory polygons with dark map styling, fortress/war visual states, custom runner marker, zone bottom sheet, and viewport legend.
- Expo Location foreground/background tracking with a TaskManager background queue.
- Turf.js helpers for buffered run polygons, area, overlaps, and own-zone merges.
- Firebase Auth, Firestore, Storage, Functions, and Expo Notifications integration points.
- Zustand app state with demo data so the app is usable before Firebase keys are added.
- Cloud Functions skeleton for `onRunUpload`, `resolveWar`, `monthlyReset`, and `onZoneCapture`.
- Settings for units, map style, notification preferences, fuzzy mode, Apple Health, and Google Fit toggles.

## Version note

The app targets Expo SDK 53 because the prompt explicitly asks for React Native Reanimated 3. Expo SDK 53 bundles `react-native-reanimated` `~3.17.4`, while newer Expo SDKs have moved to Reanimated 4. The SDK 53 platform floor still satisfies the requested minimums: iOS 15.1+ and Android 7+.

Official references:

- [Expo SDK versions](https://docs.expo.dev/versions/latest/)
- [Expo SDK 53 Reanimated](https://docs.expo.dev/versions/v53.0.0/sdk/reanimated/)
- [Expo SDK 53 Location background configuration](https://docs.expo.dev/versions/v53.0.0/sdk/location/)
- [Expo SDK 53 React Native Maps](https://docs.expo.dev/versions/v53.0.0/sdk/map-view/)

## Setup

1. Install dependencies:

```bash
npm install
npx expo install --fix
npm --prefix functions install
```

2. Copy `.env.example` to `.env` and fill Firebase, Google Auth, and Google Maps keys.

3. Replace `.firebaserc` project id:

```json
{
  "projects": {
    "default": "your-firebase-project-id"
  }
}
```

4. Start the app:

```bash
npm start
```

Background location and push notifications require an Expo development build:

```bash
eas build --profile development --platform ios
eas build --profile development --platform android
```

## Firebase collections

The app and functions use:

- `/users/{uid}`
- `/runs/{runId}`
- `/zones/{zoneId}`
- `/wars/{warId}`
- `/leaderboard/{monthKey}/entries/{uid}`
- `/clans/{clanId}`
- `/history/{monthKey}/zones/{zoneId}`
- `/history/{monthKey}/wars/{warId}`
- `/history/{monthKey}/leaderboard/{uid}`

## Cloud Functions

Build and run locally:

```bash
npm run functions:build
npm run functions:serve
```

Deploy:

```bash
firebase deploy
```

## V1 boundaries

The project includes product-ready scaffolding and the core game logic paths. Apple Health and Google Fit are represented in settings as integration toggles, but native health sync is left as a follow-up because it requires provider-specific configuration and store review language. In-app purchases, fulfillment, real-time spectator mode, and AR overlays are intentionally out of scope for V1.
