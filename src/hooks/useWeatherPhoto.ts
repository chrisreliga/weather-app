import { useQuery } from '@tanstack/react-query';
import { fetchWeatherPhoto } from '../api/unsplash';

// Fetches a weather-condition photo from Unsplash.
// Used as the fallback when no city photo is available.
// Cached for 1 hour — the weather rarely changes fast enough to need more.
export function useWeatherPhoto(weatherCode: number | null, isDay: 0 | 1 | null) {
  return useQuery({
    queryKey: ['weatherPhoto', weatherCode, isDay],
    queryFn: () => fetchWeatherPhoto(weatherCode!, isDay!),
    enabled: weatherCode !== null && isDay !== null,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });
}
