import { useQuery } from '@tanstack/react-query';
import { fetchWeather } from '../api/weather';
import { useSettingsStore } from '../store/settingsStore';
import { TemperatureUnit } from '../types/weather';

// useWeather fetches weather for a given lat/lon.
// It returns whatever TanStack Query gives us: data, isLoading, error, refetch.
export function useWeather(latitude: number | null, longitude: number | null) {
  // Read the current unit setting ('C' or 'F') directly from our Zustand store.
  const unit = useSettingsStore((state) => state.unit);

  // useQuery is the core of TanStack Query.
  // - "queryKey" is a unique ID for this request. If any value in the array changes
  //   (e.g. the unit switches from C to F), TanStack Query automatically re-fetches.
  // - "queryFn" is the actual function that fetches the data.
  // - "enabled" means "only fetch if we actually have coordinates". Without this,
  //   it would try to fetch with null values before GPS is ready.
  return useQuery({
    queryKey: ['weather', latitude, longitude, unit],
    queryFn: () => fetchWeather(latitude!, longitude!, unit),
    enabled: latitude !== null && longitude !== null,
    staleTime: 1000 * 60 * 10, // treat data as fresh for 10 minutes before refetching
  });
}
