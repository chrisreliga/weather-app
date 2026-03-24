import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TemperatureUnit } from "../types/weather";

interface SettingsStore {
  unit: TemperatureUnit;
  isDarkMode: boolean;
  setUnit: (unit: TemperatureUnit) => void;
  toggleDarkMode: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      unit: "F",
      isDarkMode: true, // default dark to match the app's aesthetic
      setUnit: (unit) => set({ unit }),
      toggleDarkMode: () => set((prev) => ({ isDarkMode: !prev.isDarkMode })),
    }),
    {
      name: "settings",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
