
# Dragontail Location Tracker (Expo, TypeScript)

Implements the home assignment requirements:

- Collect user location every **N seconds** (default 8s), runs in background via `expo-location` + `expo-task-manager`.
- After **10 minutes without movement**, sends a push notification. **Tapping** it stops tracking.
- Locations screen with list, **delete / edit / open map**.
- Settings: toggle push notifications, change sampling interval (seconds). Bonus: **Share location**.
- Written in **TypeScript** with strict settings (no `any`). Lightweight state via **Zustand** + AsyncStorage persistence.
- Beautiful but simple UI; easily themeable.

## Quick start

```bash
pnpm i # or npm i / yarn
pnpm start
```

> Make sure you have the Expo CLI and an emulator or the Expo Go app installed.

### Installing dependencies

Use Expo's install helper to ensure correct versions (SDK 51):

```bash
npx expo install expo-location expo-task-manager expo-notifications @react-native-async-storage/async-storage react-native-maps expo-router
```

### iOS

- The project sets required Info.plist keys for background location.
- In the simulator, background location is limited; test on a real device when possible.

### Android

- The project requests foreground + background location + notifications permissions.
- A foreground service notification is shown while tracking.

## How to use

1. Open the app → **Start Tracking** to begin background collection.
2. **Settings** → adjust **Sampling interval** and **Enable push notifications**.
3. When stationary for 10 minutes, you'll receive a notification; tap it to **Stop Tracking**.
4. **Locations** list → `Open Map` / `Edit` note / `Delete` / `Share`.

## Structure

```
app/
  _layout.tsx
  index.tsx        # Locations list
  settings.tsx
  map.tsx
  edit.tsx
src/
  components/LocationItem.tsx
  lib/location.ts  # Background task and logic
  store/locations.ts
  store/settings.ts
assets/            # icons & splash placeholders
```

## Notes

- No `expo-background-fetch` is used (avoids version mismatch). Tracking relies on `startLocationUpdatesAsync`'s `timeInterval`.
- Stationary logic: if no movement > 10 minutes (threshold 3 meters), we notify once and allow stopping by tapping.
- All Typescript strictly typed; ESLint rule forbids `any`.

## License

MIT
