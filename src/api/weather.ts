import { WeatherResponse, TemperatureUnit } from "../types/weather";

// The base URL for the Open-Meteo weather API.
const WEATHER_BASE_URL = "https://api.open-meteo.com/v1";

// fetchWeather takes a latitude/longitude pair and returns the full weather response.
//
// "unit" defaults to 'C' if not provided — the "= 'C'" is a default parameter.
export async function fetchWeather(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit = "C",
): Promise<WeatherResponse> {
  // Open-Meteo uses "celsius" or "fahrenheit" as the parameter value.
  const temperatureUnit = unit === "C" ? "celsius" : "fahrenheit";

  // We request several fields in one call:
  // - current_weather: the "right now" conditions
  // - hourly: hour-by-hour temperature, weather code, and rain chance (168 hours = 7 days)
  // - daily: 7-day forecast fields (max/min temp, weather code, rain chance)
  // - timezone=auto: uses the correct timezone for the given coordinates
  const url =
    `${WEATHER_BASE_URL}/forecast` +
    `?latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&current_weather=true` +
    `&hourly=temperature_2m,weathercode,precipitation_probability` +
    `&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max` +
    `&temperature_unit=${temperatureUnit}` +
    `&timezone=auto` +
    `&forecast_days=7`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`);
  }

  const data: WeatherResponse = await response.json();
  return data;
}
