// ─────────────────────────────────────────────────────────────
// WEATHER TYPES
//
// These describe the shape of data we get back from Open-Meteo.
// Think of them as a "contract" — we're telling TypeScript:
// "whenever you see a WeatherResponse, it will always look like this."
// ─────────────────────────────────────────────────────────────

// A WeatherCode is just a number (e.g. 0 = clear sky, 61 = rain).
// Open-Meteo uses the WMO standard for these codes.
// Giving it a name makes our code easier to read than using "number" everywhere.
export type WeatherCode = number;

// CurrentWeather describes the "right now" weather object.
// The "?" after a field name means it's optional — it might not always be present.
export interface CurrentWeather {
  temperature: number; // e.g. 21.4 (in °C or °F depending on API params)
  windspeed: number; // e.g. 14.2 km/h
  winddirection: number; // e.g. 270 (degrees, like a compass)
  weathercode: WeatherCode; // e.g. 3 (overcast)
  is_day: 0 | 1; // 0 = night, 1 = day (useful for icons)
  time: string; // e.g. "2026-03-19T14:00"
}

// HourlyForecast describes the hour-by-hour data block.
// Like DailyForecast, every field is a parallel array — index 0 is hour 0, etc.
export interface HourlyForecast {
  time: string[]; // ["2026-03-22T00:00", "2026-03-22T01:00", ...]
  temperature_2m: number[]; // temperature for each hour
  weathercode: WeatherCode[]; // condition code for each hour
  precipitation_probability: number[]; // rain chance per hour (0–100)
}

// DailyForecast describes the 7-day forecast block.
// Notice each field is an ARRAY — Open-Meteo sends one value per day,
// so day 0 of time[], day 0 of temperature_2m_max[], etc. all line up.
export interface DailyForecast {
  time: string[]; // ["2026-03-19", "2026-03-20", ...]
  temperature_2m_max: number[]; // max temp for each day
  temperature_2m_min: number[]; // min temp for each day
  weathercode: WeatherCode[]; // condition code for each day
  precipitation_probability_max: number[]; // chance of rain per day (0–100)
}

// WeatherResponse is the full object we get back from the API.
// It contains the two pieces above plus the location coordinates.
export interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string; // e.g. "Europe/London"
  current_weather: CurrentWeather;
  hourly: HourlyForecast;
  daily: DailyForecast;
}

// ─────────────────────────────────────────────────────────────
// GEOCODING TYPES
//
// These describe the data from the Open-Meteo Geocoding API,
// which converts a city name into coordinates.
// ─────────────────────────────────────────────────────────────

// One city result from a search (e.g. searching "Paris" returns several matches).
export interface GeocodingResult {
  id: number;
  name: string; // city name, e.g. "Paris"
  latitude: number;
  longitude: number;
  country: string; // e.g. "France"
  country_code: string; // e.g. "FR"
  admin1?: string; // region/state, e.g. "Île-de-France" (optional)
}

// The full geocoding API response — just a list of matching cities.
export interface GeocodingResponse {
  results: GeocodingResult[];
}

// ─────────────────────────────────────────────────────────────
// APP-LEVEL TYPES
//
// These aren't from the API — they're types we made up ourselves
// to describe data our app uses internally.
// ─────────────────────────────────────────────────────────────

// TemperatureUnit is a "union type" — it can only ever be one of these two strings.
// This prevents typos like "celsius" or "Fahrenheit" from sneaking in.
export type TemperatureUnit = "C" | "F";

// A saved search entry stored locally on the device.
export interface RecentSearch {
  id: number;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}
