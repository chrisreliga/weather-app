import { useQuery } from '@tanstack/react-query';
import { fetchCityPhoto } from '../api/unsplash';

// Fetches a city photo URL from Unsplash for a given city name.
// Uses TanStack Query so the photo is cached — switching tabs and coming back
// won't re-fetch the same photo.
export function useCityPhoto(
  cityName: string | null,
  lat?: number | null,
  lon?: number | null,
) {
  return useQuery({
    queryKey: ['cityPhoto', cityName, lat, lon],
    queryFn: () => fetchCityPhoto(cityName!, lat, lon),
    enabled: cityName !== null && cityName.length > 0,
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
  });
}
