import { TemperatureUnit, HourlyForecast } from '../types/weather';

export function formatTemp(value: number, unit: TemperatureUnit): string {
  return `${Math.round(value)}°${unit}`;
}

export function formatDay(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

// Returns the current local time for a given IANA timezone
export function formatCityTime(timezone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

// Parses directly from the string to avoid timezone confusion — API returns local time, not UTC
export function formatHour(timeString: string): string {
  const hourStr = timeString.split('T')[1];
  const hour = parseInt(hourStr.split(':')[0], 10);
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  return hour < 12 ? `${hour}am` : `${hour - 12}pm`;
}

// Approximates day/night for hourly icons — API only gives is_day for the current moment
export function isHourDay(timeString: string): 0 | 1 {
  const hour = parseInt(timeString.split('T')[1].split(':')[0], 10);
  return hour >= 6 && hour < 20 ? 1 : 0;
}

// Slices the next 24 hours of forecast data starting from the current hour
export function getHourlySlice(
  hourly: HourlyForecast
): { time: string; temperature: number; weathercode: number }[] {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const nowStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:00`;

  let startIdx = hourly.time.findIndex((t) => t >= nowStr);
  if (startIdx === -1) startIdx = 0;

  return Array.from({ length: 24 }, (_, i) => ({
    time: hourly.time[startIdx + i],
    temperature: hourly.temperature_2m[startIdx + i],
    weathercode: hourly.weathercode[startIdx + i],
  })).filter((h) => h.time !== undefined);
}
