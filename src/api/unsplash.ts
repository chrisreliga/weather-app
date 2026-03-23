// ─────────────────────────────────────────────────────────────
// Unsplash Photo API
//
// Fetches a city photo to use as the background of the weather card.
//
// SETUP: Replace 'YOUR_KEY_HERE' with your Access Key from:
//   https://unsplash.com/developers → Your apps → New Application
//
// Free tier: 50 requests/hour — plenty for a weather app.
// ─────────────────────────────────────────────────────────────

const UNSPLASH_ACCESS_KEY = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY ?? '';

// ─────────────────────────────────────────────────────────────
// Nominatim: nearest major city lookup
//
// When a small city has < 15 Unsplash results we use Nominatim to
// find the nearest high-importance city within ~150 km, then fetch
// that city's photo instead. This gives Pleasant Hill → SF, Mesa → Phoenix.
//
// Two-step approach:
//   1. Reverse geocode to get the state/region name
//   2. Search for cities in that state sorted by importance (OSM default)
// ─────────────────────────────────────────────────────────────
const NOMINATIM_UA = 'WeatherDashboardApp/1.0';

async function fetchNearestMajorCityName(
  lat: number,
  lon: number,
): Promise<string | null> {
  try {
    // Step 1: reverse geocode at zoom=10 to get the state
    const reverseUrl =
      `https://nominatim.openstreetmap.org/reverse` +
      `?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1&accept-language=en`;

    const reverseRes = await fetch(reverseUrl, {
      headers: { 'User-Agent': NOMINATIM_UA },
    });
    if (!reverseRes.ok) return null;

    const reverseData = await reverseRes.json();
    const state = reverseData?.address?.state;
    if (!state) return null;

    // Step 2: find most important city in the same state within a ~150 km viewbox
    const delta = 1.5; // roughly 150 km
    const viewbox = `${lon - delta},${lat + delta},${lon + delta},${lat - delta}`;
    const searchUrl =
      `https://nominatim.openstreetmap.org/search` +
      `?format=json&state=${encodeURIComponent(state)}&featuretype=city` +
      `&limit=10&bounded=1&viewbox=${viewbox}&accept-language=en`;

    const searchRes = await fetch(searchUrl, {
      headers: { 'User-Agent': NOMINATIM_UA },
    });
    if (!searchRes.ok) return null;

    const cities = await searchRes.json();
    if (!Array.isArray(cities) || cities.length === 0) return null;

    // Results are sorted by importance descending — first is the major city
    return cities[0].name ?? null;
  } catch {
    return null;
  }
}

async function fetchUnsplashPhoto(cityName: string): Promise<{ url: string | null; total: number }> {
  const query = encodeURIComponent(`${cityName} city`);
  const url =
    `https://api.unsplash.com/search/photos` +
    `?query=${query}` +
    `&per_page=1` +
    `&orientation=landscape` +
    `&client_id=${UNSPLASH_ACCESS_KEY}`;

  const res = await fetch(url);
  if (!res.ok) return { url: null, total: 0 };

  const data = await res.json();
  return {
    url: data.results?.[0]?.urls?.regular ?? null,
    total: data.total ?? 0,
  };
}

export async function fetchCityPhoto(
  cityName: string,
  lat?: number | null,
  lon?: number | null,
): Promise<string | null> {
  if (!UNSPLASH_ACCESS_KEY) return null;

  try {
    const { url, total } = await fetchUnsplashPhoto(cityName);

    // Good enough result — return directly
    if (total >= 15) return url;

    // Not enough results: try finding the nearest major city via Nominatim
    if (lat != null && lon != null) {
      const nearestCity = await fetchNearestMajorCityName(lat, lon);
      if (nearestCity && nearestCity.toLowerCase() !== cityName.toLowerCase()) {
        const { url: fallbackUrl, total: fallbackTotal } = await fetchUnsplashPhoto(nearestCity);
        if (fallbackTotal >= 15) return fallbackUrl;
      }
    }

    return null;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// Weather condition photo fallback
//
// Used when no city photo is available (small cities).
// Maps the current weather + time of day to a curated search query
// so the card always gets a real, full-bleed atmospheric photo.
// ─────────────────────────────────────────────────────────────

// Queries are tightly scoped to sky and atmosphere only — no terrain, no geography.
// "aerial" and "sky" bias Unsplash toward pure overhead shots so the image
// works as a universal background regardless of what city is being shown.
const WEATHER_QUERIES: Record<string, string> = {
  clear_day:          'clear blue sky sunshine aerial abstract',
  clear_night:        'starry night sky cosmos dark stars',
  partlyCloudy_day:   'clouds blue sky sunbeams aerial',
  partlyCloudy_night: 'moonlight clouds dark night sky',
  cloudy:             'overcast grey clouds sky dramatic aerial',
  foggy:              'thick fog mist white grey sky abstract',
  rainy:              'rain drops dark storm clouds sky',
  snowy:              'snowflakes blizzard white sky winter',
  stormy:             'lightning thunderstorm dark dramatic sky',
};

export async function fetchWeatherPhoto(
  weatherCode: number,
  isDay: 0 | 1,
): Promise<string | null> {
  if (!UNSPLASH_ACCESS_KEY) return null;

  // Map weather code + day/night to a query key
  let key: string;
  if (weatherCode <= 1)                          key = isDay ? 'clear_day' : 'clear_night';
  else if (weatherCode === 2)                    key = isDay ? 'partlyCloudy_day' : 'partlyCloudy_night';
  else if (weatherCode === 3)                    key = 'cloudy';
  else if (weatherCode <= 48)                    key = 'foggy';
  else if (weatherCode >= 95)                    key = 'stormy';
  else if (weatherCode >= 71 && weatherCode <= 77) key = 'snowy';
  else                                           key = 'rainy'; // drizzle, rain, showers

  try {
    const query = encodeURIComponent(WEATHER_QUERIES[key]);
    const url =
      `https://api.unsplash.com/search/photos` +
      `?query=${query}` +
      `&per_page=1` +
      `&orientation=landscape` +
      `&client_id=${UNSPLASH_ACCESS_KEY}`;

    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    return data.results?.[0]?.urls?.regular ?? null;
  } catch {
    return null;
  }
}
