
import "react-native-get-random-values";
import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {INITIAL_INTERVAL_SEC, useSettingsStore} from "@/store/settings";
import type { LocationObject } from "expo-location";
import { AppState } from "react-native";
import {LocationEntry, useLocationStore} from "@/store/locations";
import { v4 as uuidv4 } from "uuid";
import {LocationObjectCoords} from "expo-location/src/Location.types";


export const TASK_NAME = "DLT_LOCATION_TRACKING_TASK";
const LAST_MOVEMENT_AT_KEY = "lastMovementAt";
const STATIONARY_MINUTES = 2;
const STATIONARY_DISTANCE_M = 3;

function distanceMeters(a: LocationObjectCoords, b: LocationObjectCoords): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const sinDLat = Math.sin(dLat/2);
  const sinDLon = Math.sin(dLon/2);
  const h = sinDLat*sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon*sinDLon;
  return 2 * R * Math.asin(Math.sqrt(h));
}

let lastUpdateTime: number | null = null;

TaskManager.defineTask(TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error("Location task error:", error);
    return;
  }

  const { locations } = data as { locations: Location.LocationObject[] };
  if (!locations || locations.length === 0) return;

  const loc = locations[0]!;
  const now = Date.now();

  // read interval from store
  const intervalSec = useSettingsStore.getState().samplingIntervalSec ?? INITIAL_INTERVAL_SEC;

  // Manual throttle: skip if last update was too recent - for ios
  if (lastUpdateTime && now - lastUpdateTime < intervalSec * 1000) {
    return;
  }

  lastUpdateTime = now;

  await onLocation(loc);
});

async function onLocation(loc: LocationObject): Promise<void> {
  const entry: LocationEntry = {
    id: uuidv4(),
    timestamp: Date.now(),
    coords: {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      accuracy: Location.Accuracy.Low,
      altitudeAccuracy: loc.coords.altitudeAccuracy ?? null,
      heading: loc.coords.heading ?? null,
      altitude: loc.coords.altitude ?? null,
      speed: loc.coords.speed ?? null
    }
  };

  const store = useLocationStore.getState();
  store.add(entry);

  // Stationary detection
  const lastRaw = await AsyncStorage.getItem("lastRecordedCoords");
  const last: LocationObjectCoords | undefined = lastRaw ? JSON.parse(lastRaw) : undefined;
  if (last) {
    const d = distanceMeters(last, entry.coords);
    if (d >= STATIONARY_DISTANCE_M) {
      await AsyncStorage.setItem(LAST_MOVEMENT_AT_KEY, String(Date.now()));
    }
  } else {
    await AsyncStorage.setItem(LAST_MOVEMENT_AT_KEY, String(Date.now()));
  }
  await AsyncStorage.setItem("lastRecordedCoords", JSON.stringify(entry.coords));

  await maybeNotifyStationary();
}

async function maybeNotifyStationary(): Promise<void> {
  const last = await AsyncStorage.getItem(LAST_MOVEMENT_AT_KEY);
  const settingsRaw = await AsyncStorage.getItem("settings");
  const settings = settingsRaw ? JSON.parse(settingsRaw) as { notificationsEnabled: boolean } : { notificationsEnabled: true };
  if (!settings.notificationsEnabled) return;

  const lastTs = last ? Number(last) : Date.now();
  const minutes = (Date.now() - lastTs) / 60000;
  if (minutes >= STATIONARY_MINUTES) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "No movement detected",
        body: `You've been stationary for ${STATIONARY_MINUTES} minutes. Tap to stop tracking.`,
        data: { action: "stop-tracking" }
      },
      trigger: null
    });
  }
}

export async function ensurePermissions(): Promise<boolean> {
  const fg = await Location.requestForegroundPermissionsAsync();// ask user permission for location while app in use
  if (fg.status !== "granted") return false;
  const bg = await Location.requestBackgroundPermissionsAsync();// ask user permission for location while app in background
  if (bg.status !== "granted") return false;

  const notif = await Notifications.getPermissionsAsync();// ask for notifications current permissions
  if (notif.status !== "granted") {
    await Notifications.requestPermissionsAsync();
  }
  return true;
}

export async function isTrackingActive(taskName: string): Promise<boolean> {
  try {
    // checking if the task for location is registered
    return await Location.hasStartedLocationUpdatesAsync(taskName);
  } catch (err) {
    return false;
  }
}

export async function startTracking(): Promise<void> {
  const settingsRaw = await AsyncStorage.getItem("settings");
  const settings = settingsRaw ? JSON.parse(settingsRaw) as { samplingIntervalSec: number } : { samplingIntervalSec: INITIAL_INTERVAL_SEC };
  const interval = settings.samplingIntervalSec ?? INITIAL_INTERVAL_SEC;

  const isRegistered = await isTrackingActive(TASK_NAME)
  if (!isRegistered) {
    await Location.startLocationUpdatesAsync(TASK_NAME, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: interval * 1000,//for android
      distanceInterval: 0,
      pausesUpdatesAutomatically: false,
      foregroundService: {
        notificationTitle: "Tracking location",
        notificationBody: "Location tracking is active."
      },
      showsBackgroundLocationIndicator: true
    });
  }
  const store = useSettingsStore.getState();
  store.setIsTracking(true);

  // Listen for notification responses to stop
  Notifications.addNotificationResponseReceivedListener((response) => {
    const action = response.notification.request.content.data?.["action"];
    if (action === "stop-tracking") {
      void stopTracking();
    }
  });

  // refresh last movement time on app active to avoid false positives
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      void AsyncStorage.setItem(LAST_MOVEMENT_AT_KEY, String(Date.now()));
    }
  });
}

export async function stopTracking(): Promise<void> {
  try {
    const isRegistered = await isTrackingActive(TASK_NAME)
    if (isRegistered) {
      await Location.stopLocationUpdatesAsync(TASK_NAME);
    }
  } catch (err) {
    console.warn("Failed to stop tracking:", err);
  }
  const store = useSettingsStore.getState();
  store.setIsTracking(false);
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export async function autoClearOldLocations() {
  const DAY_IN_MS = 24 * 60 * 60 * 1000;
  const days = useSettingsStore.getState().autoClearDays;
  if (!days || days < 1) return;

  const now = new Date();

  // cutoff = תחילת היום פחות (days - 1) ימים במילישניות
  const cutoff = startOfDay(now) - (days - 1) * DAY_IN_MS;

  const raw = await AsyncStorage.getItem("locations");
  if (!raw) return;

  const parsed = JSON.parse(raw) as LocationEntry[];

  // נשאיר רק מיקומים חדשים יותר מה־cutoff
  const filtered = parsed.filter((loc) => loc.timestamp >= cutoff);

  await AsyncStorage.setItem("locations", JSON.stringify(filtered));
  useLocationStore.setState({ locations: filtered });
}
