import { TemperatureUnit, HourlyForecast } from '../types/weather';

// Rounds a temperature and adds the unit symbol.
// e.g. formatTemp(21.449, 'C') → "21°C"
export function formatTemp(value: number, unit: TemperatureUnit): string {
  return `${Math.round(value)}°${unit}`;
}

// Turns an ISO date string like "2026-03-19" into something readable like "Thu 19 Mar".
export function formatDay(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

// Returns the actual current local time for a city, given its IANA timezone
// from the Open-Meteo response (e.g. "America/Los_Angeles").
// Uses the device's real clock so it's always accurate to the second.
export function formatCityTime(timezone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

// Turns an ISO datetime like "2026-03-22T14:00" into "2pm".
// We parse the string directly (not via Date) to avoid timezone confusion —
// the API returns times in the location's local timezone, not UTC.
export function formatHour(timeString: string): string {
  const hourStr = timeString.split('T')[1]; // e.g. "14:00"
  const hour = parseInt(hourStr.split(':')[0], 10);
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

// Approximates whether a given hour is daytime (used for hourly icon selection).
// The API only gives us is_day for the current moment, not per-hour.
export function isHourDay(timeString: string): 0 | 1 {
  const hour = parseInt(timeString.split('T')[1].split(':')[0], 10);
  return hour >= 6 && hour < 20 ? 1 : 0;
}

// Finds the next 24 hours of hourly data starting from the current hour.
// The API gives us 168 hours (7 days) — we slice out just what we need.
export function getHourlySlice(
  hourly: HourlyForecast
): { time: string; temperature: number; weathercode: number }[] {
  // Build a string that looks like "2026-03-22T14:00" for right now
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const nowStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:00`;

  // Find the first hour that is >= right now
  let startIdx = hourly.time.findIndex((t) => t >= nowStr);
  if (startIdx === -1) startIdx = 0;

  // Return the next 24 hours as a clean array of objects
  return Array.from({ length: 24 }, (_, i) => ({
    time: hourly.time[startIdx + i],
    temperature: hourly.temperature_2m[startIdx + i],
    weathercode: hourly.weathercode[startIdx + i],
  })).filter((h) => h.time !== undefined);
}
