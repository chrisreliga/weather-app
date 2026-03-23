import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TemperatureUnit } from "../types/weather";

// This describes the shape of our settings store —
// what data it holds and what actions can change it.
interface SettingsStore {
  unit: TemperatureUnit; // 'C' or 'F'
  isDarkMode: boolean;
  setUnit: (unit: TemperatureUnit) => void;
  toggleDarkMode: () => void;
}

// create() builds the store. We wrap it in persist() so settings survive
// the app being closed — they're saved to the device via AsyncStorage.
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      // Default values — dark mode on by default to match the app's aesthetic
      unit: "F",
      isDarkMode: true,

      setUnit: (unit) => set({ unit }),
      toggleDarkMode: () => set((prev) => ({ isDarkMode: !prev.isDarkMode })),
    }),
    {
      // "name" is the key used to store this data in AsyncStorage
      name: "settings",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
