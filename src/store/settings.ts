
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

type SettingsState = {
  notificationsEnabled: boolean;
  samplingIntervalSec: number;
  isTracking: boolean;
  toggleNotifications: () => void;
  setSamplingInterval: (sec: number) => void;
  setIsTracking: (on: boolean) => void;
  hydrate: () => Promise<void>;
  autoClearDays: number;
  setAutoClearDays: (days: number) => void;
};

const STORAGE_KEY = "settings";
export const INITIAL_INTERVAL_SEC = 8;

export const useSettingsStore = create<SettingsState>((set, get) => ({
  notificationsEnabled: true,
  samplingIntervalSec: INITIAL_INTERVAL_SEC,
  isTracking: false,
  toggleNotifications: () => set((s) => {
    const next = !s.notificationsEnabled;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, notificationsEnabled: next }));
    return { notificationsEnabled: next };
  }),
  setSamplingInterval: (sec: number) => set((s) => {
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, samplingIntervalSec: sec }));
    return { samplingIntervalSec: sec };
  }),
  setIsTracking: (on: boolean) => set((s) => {
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, isTracking: on }));
    return { isTracking: on };
  }),
  hydrate: async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Pick<SettingsState, "notificationsEnabled" | "samplingIntervalSec" | "isTracking">;
      set(parsed);
    }
  },
  autoClearDays: 2,
  setAutoClearDays: (days) => set({ autoClearDays: days }),
}));
