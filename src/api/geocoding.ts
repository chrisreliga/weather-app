import { GeocodingResponse, GeocodingResult } from '../types/weather';

// The base URL for the Open-Meteo geocoding API.
// This API takes a city name and returns a list of matching locations.
const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1';

// searchCities takes a city name typed by the user (e.g. "London")
// and returns an array of matching city results.
//
// The ": Promise<GeocodingResult[]>" part is TypeScript saying:
// "this function will eventually return an array of GeocodingResult objects"
export async function searchCities(query: string): Promise<GeocodingResult[]> {
  // If the user hasn't typed anything, return an empty array immediately.
  // No need to hit the network for a blank search.
  if (!query.trim()) return [];

  // Build the full URL. encodeURIComponent handles special characters
  // e.g. "São Paulo" becomes "S%C3%A3o%20Paulo" so the URL stays valid.
  const url = `${GEOCODING_BASE_URL}/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;

  // fetch() sends an HTTP GET request to the URL and waits for a response.
  const response = await fetch(url);

  // If the server returned an error (e.g. 500, 404), throw so the caller knows.
  if (!response.ok) {
    throw new Error(`Geocoding request failed: ${response.status}`);
  }

  // .json() reads the response body and parses it from raw text into a JS object.
  // We tell TypeScript it matches our GeocodingResponse interface.
  const data: GeocodingResponse = await response.json();

  // The API omits the "results" field entirely if nothing matched,
  // so we fall back to an empty array with "?? []".
  return data.results ?? [];
}
