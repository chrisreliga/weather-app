import { useQuery } from '@tanstack/react-query';
import { fetchWeather } from '../api/weather';
import { useSettingsStore } from '../store/settingsStore';

export function useWeather(latitude: number | null, longitude: number | null) {
  const unit = useSettingsStore((state) => state.unit);

  return useQuery({
    queryKey: ['weather', latitude, longitude, unit],
    queryFn: () => fetchWeather(latitude!, longitude!, unit),
    enabled: latitude !== null && longitude !== null,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
