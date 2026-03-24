import { WeatherResponse, TemperatureUnit } from "../types/weather";

const WEATHER_BASE_URL = "https://api.open-meteo.com/v1";

export async function fetchWeather(
  latitude: number,
  longitude: number,
  unit: TemperatureUnit = "C",
): Promise<WeatherResponse> {
  const temperatureUnit = unit === "C" ? "celsius" : "fahrenheit";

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
