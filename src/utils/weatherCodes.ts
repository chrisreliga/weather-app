import { WeatherCode } from '../types/weather';

// Maps WMO weather codes to MaterialCommunityIcons names and readable labels.
// We store separate day/night icons so a clear sky shows a sun during the day
// and a moon at night — the API's is_day flag tells us which to use.
const weatherCodeMap: Record<number, { label: string; dayIcon: string; nightIcon: string }> = {
  0:  { label: 'Clear sky',      dayIcon: 'weather-sunny',            nightIcon: 'weather-night' },
  1:  { label: 'Mainly clear',   dayIcon: 'weather-partly-cloudy',    nightIcon: 'weather-night-partly-cloudy' },
  2:  { label: 'Partly cloudy',  dayIcon: 'weather-partly-cloudy',    nightIcon: 'weather-night-partly-cloudy' },
  3:  { label: 'Overcast',       dayIcon: 'weather-cloudy',           nightIcon: 'weather-cloudy' },
  45: { label: 'Foggy',          dayIcon: 'weather-fog',              nightIcon: 'weather-fog' },
  48: { label: 'Icy fog',        dayIcon: 'weather-fog',              nightIcon: 'weather-fog' },
  51: { label: 'Light drizzle',  dayIcon: 'weather-drizzle',          nightIcon: 'weather-drizzle' },
  53: { label: 'Drizzle',        dayIcon: 'weather-drizzle',          nightIcon: 'weather-drizzle' },
  55: { label: 'Heavy drizzle',  dayIcon: 'weather-rainy',            nightIcon: 'weather-rainy' },
  61: { label: 'Light rain',     dayIcon: 'weather-rainy',            nightIcon: 'weather-rainy' },
  63: { label: 'Rain',           dayIcon: 'weather-rainy',            nightIcon: 'weather-rainy' },
  65: { label: 'Heavy rain',     dayIcon: 'weather-pouring',          nightIcon: 'weather-pouring' },
  71: { label: 'Light snow',     dayIcon: 'weather-snowy',            nightIcon: 'weather-snowy' },
  73: { label: 'Snow',           dayIcon: 'weather-snowy',            nightIcon: 'weather-snowy' },
  75: { label: 'Heavy snow',     dayIcon: 'weather-snowy-heavy',      nightIcon: 'weather-snowy-heavy' },
  80: { label: 'Light showers',  dayIcon: 'weather-partly-rainy',     nightIcon: 'weather-partly-rainy' },
  81: { label: 'Showers',        dayIcon: 'weather-rainy',            nightIcon: 'weather-rainy' },
  82: { label: 'Heavy showers',  dayIcon: 'weather-pouring',          nightIcon: 'weather-pouring' },
  95: { label: 'Thunderstorm',   dayIcon: 'weather-lightning-rainy',  nightIcon: 'weather-lightning-rainy' },
  96: { label: 'Thunderstorm',   dayIcon: 'weather-lightning-rainy',  nightIcon: 'weather-lightning-rainy' },
  99: { label: 'Thunderstorm',   dayIcon: 'weather-lightning-rainy',  nightIcon: 'weather-lightning-rainy' },
};

// Maps weather codes to large native emoji for the no-photo card fallback.
// iOS renders emoji with 3D depth at large sizes — no assets needed.
export function getWeatherEmoji(code: number, isDay: 0 | 1 = 1): string {
  if (code === 0)  return isDay ? '☀️' : '🌙';
  if (code <= 2)   return isDay ? '⛅' : '🌤️';
  if (code === 3)  return '☁️';
  if (code <= 48)  return '🌫️';
  if (code <= 57)  return '🌦️';
  if (code <= 67)  return '🌧️';
  if (code <= 77)  return '❄️';
  if (code <= 82)  return '🌦️';
  if (code <= 86)  return '🌨️';
  return '⛈️';
}

// isDay defaults to 1 (daytime) — safe for daily forecasts where we don't have per-row is_day
export function getWeatherInfo(code: WeatherCode, isDay: 0 | 1 = 1): { label: string; icon: string } {
  const entry = weatherCodeMap[code] ?? {
    label: 'Unknown',
    dayIcon: 'weather-cloudy',
    nightIcon: 'weather-night',
  };
  return {
    label: entry.label,
    icon: isDay === 1 ? entry.dayIcon : entry.nightIcon,
  };
}
