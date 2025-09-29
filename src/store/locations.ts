
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {LocationObjectCoords} from "expo-location/src/Location.types";

export type Coords = LocationObjectCoords
export type LocationEntry = { id: string; timestamp: number; coords: Coords; note?: string };

type LocationState = {
  locations: LocationEntry[];
  add: (entry: LocationEntry) => void;
  remove: (id: string) => void;
  updateNote: (id: string, note: string) => void;
  getById: (id: string) => LocationEntry | undefined;
  loadFromStorage: () => Promise<void>;
  clearAll: () => Promise<void>;
};

const STORAGE_KEY = "locations";

export const useLocationStore = create<LocationState>((set, get) => ({
  locations: [],
  add: (entry: LocationEntry) => set((s) => {
    const next = [entry, ...s.locations];
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { locations: next };
  }),
  remove: (id: string) => set((s) => {
    const next = s.locations.filter(l => l.id !== id);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { locations: next };
  }),
  updateNote: (id: string, note: string) => set((s) => {
    const next = s.locations.map(l => l.id === id ? { ...l, note } : l);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { locations: next };
  }),
  getById: (id: string) => get().locations.find(l => l.id === id),
  loadFromStorage: async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocationEntry[];
      set({ locations: parsed });
    }
  },
  clearAll: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ locations: [] });
  }
}));
