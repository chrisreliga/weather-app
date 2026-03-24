import { GeocodingResponse, GeocodingResult } from '../types/weather';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1';

export async function searchCities(query: string): Promise<GeocodingResult[]> {
  if (!query.trim()) return [];

  const url = `${GEOCODING_BASE_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Geocoding request failed: ${response.status}`);
  }

  const data: GeocodingResponse = await response.json();

  // API omits "results" entirely when nothing matched
  return data.results ?? [];
}
