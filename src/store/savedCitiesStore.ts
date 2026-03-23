import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GeocodingResult } from '../types/weather';

interface SavedCitiesStore {
  savedCities: GeocodingResult[];
  addCity: (city: GeocodingResult) => void;
  removeCity: (id: number) => void;
  isSaved: (id: number) => boolean;
}

// Same persist pattern as settingsStore — saved cities survive app restarts.
// The "get" parameter lets actions read the current state (used in isSaved).
export const useSavedCitiesStore = create<SavedCitiesStore>()(
  persist(
    (set, get) => ({
      savedCities: [],

      // Only add if not already saved (prevents duplicates)
      addCity: (city) =>
        set((prev) => ({
          savedCities: prev.savedCities.some((c) => c.id === city.id)
            ? prev.savedCities
            : [city, ...prev.savedCities],
        })),

      removeCity: (id) =>
        set((prev) => ({
          savedCities: prev.savedCities.filter((c) => c.id !== id),
        })),

      // Returns true/false — used to show the save/unsave button state
      isSaved: (id) => get().savedCities.some((c) => c.id === id),
    }),
    {
      name: 'saved-cities',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
