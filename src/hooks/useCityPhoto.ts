import { useQuery } from '@tanstack/react-query';
import { fetchCityPhoto } from '../api/unsplash';

// Photo results are cached for 1hr (staleTime) and kept for 24hr (gcTime)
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
