import { WeatherCode } from '../types/weather';

// ─────────────────────────────────────────────────────────────
// Dynamic Gradient System
//
// Maps time of day + weather condition → a 3-color gradient array.
// Used as the full-screen background on Home and City Detail.
//
// Rules:
//   - No pure #000000 or #FFFFFF — every color has visible hue
//   - Always 3 stops for smooth depth
//   - Mood should feel emotionally appropriate (stormy feels heavy,
//     clear morning feels crisp and bright, sunset feels warm)
// ─────────────────────────────────────────────────────────────

type TimePeriod = 'night' | 'dawn' | 'morning' | 'midday' | 'afternoon' | 'sunset' | 'evening';
type WeatherMood = 'clear' | 'partlyCloudy' | 'cloudy' | 'foggy' | 'rainy' | 'snowy' | 'stormy';

// Maps a WMO weather code to a visual mood category
function getWeatherMood(code: WeatherCode): WeatherMood {
  if (code <= 1) return 'clear';
  if (code === 2) return 'partlyCloudy';
  if (code === 3) return 'cloudy';
  if (code <= 48) return 'foggy';
  if (code >= 95) return 'stormy';
  if (code >= 71 && code <= 77) return 'snowy';
  return 'rainy'; // covers drizzle (51-67) and showers (80-82)
}

// Parses the hour from Open-Meteo's time string ("2026-03-22T14:00")
function getTimePeriod(timeString: string): TimePeriod {
  const hour = parseInt(timeString.split('T')[1].split(':')[0], 10);
  if (hour < 5)  return 'night';
  if (hour < 7)  return 'dawn';
  if (hour < 11) return 'morning';
  if (hour < 15) return 'midday';
  if (hour < 18) return 'afternoon';
  if (hour < 21) return 'sunset';
  return 'evening';
}

// Every combination of time × weather has a handcrafted 3-color palette.
// Colors go top → bottom of the screen.
//
// Design principles:
//   - Dark at the top (overhead sky is always deeper), lighter toward horizon
//   - Stay within a narrow hue family — no cross-family jumps (purple→orange)
//   - Lower saturation than typical app gradients — feel like film photography
//   - Weather variants desaturate/darken from their clear-sky counterpart
const gradients: Record<TimePeriod, Record<WeatherMood, readonly [string, string, string]>> = {
  night: {
    clear:        ['#060818', '#0b1232', '#121e50'], // near-black → deep navy
    partlyCloudy: ['#070918', '#0c1128', '#131c40'], // same, slightly less blue
    cloudy:       ['#080810', '#0e0e1e', '#14162a'], // near-black slate
    foggy:        ['#080a14', '#0f1220', '#16182e'], // dark blue-grey
    rainy:        ['#040810', '#080f1c', '#0e162a'], // darkest navy
    snowy:        ['#07091e', '#0d1038', '#13184e'], // dark indigo
    stormy:       ['#040406', '#070710', '#0b0b16'], // near-total black
  },
  dawn: {
    clear:        ['#160c38', '#6a2855', '#b85c42'], // indigo → wine → muted terracotta
    partlyCloudy: ['#141038', '#58284e', '#925044'], // same, more muted
    cloudy:       ['#141230', '#362844', '#5e4858'], // dark muted plum
    foggy:        ['#131028', '#34284a', '#5e4e62'], // dusky plum-grey
    rainy:        ['#0c0a24', '#1a183c', '#2c2852'], // dark indigo
    snowy:        ['#100e30', '#2a2660', '#504880'], // indigo-lavender
    stormy:       ['#06050e', '#0e0c1c', '#16142a'], // very dark
  },
  morning: {
    clear:        ['#0c3868', '#1668a8', '#4296cc'], // deep ocean → clear sky
    partlyCloudy: ['#103060', '#1e5a90', '#4888b4'], // same, slightly grey
    cloudy:       ['#263848', '#3e5464', '#5c7282'], // blue-grey slate
    foggy:        ['#344248', '#506068', '#728284'], // grey-steel
    rainy:        ['#162030', '#243650', '#365268'], // dark slate
    snowy:        ['#264060', '#487088', '#6e9cb0'], // ice blue
    stormy:       ['#101c28', '#1c2e3c', '#283e52'], // deep storm slate
  },
  midday: {
    clear:        ['#083672', '#1264ae', '#3a92cc'], // deep royal → cerulean
    partlyCloudy: ['#0c3268', '#1a5aa0', '#4088bc'], // same, slightly cooler
    cloudy:       ['#2a3e50', '#445c6c', '#607a88'], // desaturated blue-grey
    foggy:        ['#384650', '#566468', '#788486'], // grey, low saturation
    rainy:        ['#0e1e3c', '#1e3460', '#2e4878'], // deep navy
    snowy:        ['#2a4668', '#4c7488', '#78a0b0'], // glacier blue
    stormy:       ['#0c1620', '#182a38', '#22384a'], // near-black storm
  },
  afternoon: {
    clear:        ['#0a3a78', '#1868b0', '#429ccb'], // deep blue → sky, warmer than midday
    partlyCloudy: ['#0e3470', '#1e60a0', '#4490c0'], // slightly warmer
    cloudy:       ['#2c4052', '#48606e', '#647e8c'], // grey-blue
    foggy:        ['#3a4a54', '#5a6a72', '#7c8c92'], // cool grey
    rainy:        ['#0c1e3c', '#1c3460', '#2e4a76'], // navy
    snowy:        ['#2c4668', '#50769a', '#7aa2b4'], // silver-blue
    stormy:       ['#0a1620', '#162838', '#223a4a'], // storm slate
  },
  sunset: {
    clear:        ['#140838', '#6c1a46', '#b84e38'], // deep indigo → burgundy → muted rust
    partlyCloudy: ['#120c36', '#5a1e44', '#9e4e3e'], // same, darker
    cloudy:       ['#161232', '#3e2848', '#6a4460'], // dark plum
    foggy:        ['#141030', '#3a2646', '#685664'], // plum-grey
    rainy:        ['#0a0828', '#181644', '#2a265a'], // deep indigo
    snowy:        ['#100e34', '#2c245a', '#524474'], // violet
    stormy:       ['#060410', '#0e0c1e', '#16142c'], // near-black
  },
  evening: {
    clear:        ['#090530', '#141062', '#1e1888'], // deep violet
    partlyCloudy: ['#090828', '#121056', '#1c1870'], // slightly muted
    cloudy:       ['#09091e', '#12122e', '#1a1a42'], // dark slate
    foggy:        ['#090b1c', '#111528', '#191e38'], // dark blue-grey
    rainy:        ['#040810', '#0a1020', '#10182e'], // near-black navy
    snowy:        ['#090c2e', '#111848', '#19205e'], // dark indigo
    stormy:       ['#040408', '#08080e', '#0d0d18'], // near-black
  },
};

// ── Main Export ────────────────────────────────────────────────────────────
//
// Call this with the current weather data from the API.
// Returns a 3-color tuple ready to pass directly to <LinearGradient colors={...} />
//
// is_day: 0 | 1 — Open-Meteo tells us if the sun is actually up at that location.
//   This matters because at high latitudes, 4pm in December can be pitch dark.
export function getDynamicGradient(
  weatherCode: WeatherCode,
  timeString: string,
  isDay: 0 | 1,
): readonly [string, string, string] {
  const period: TimePeriod = isDay === 0 ? 'night' : getTimePeriod(timeString);
  const mood = getWeatherMood(weatherCode);
  return gradients[period][mood];
}

// Used on loading/error screens where we don't have weather data yet.
// Falls back to the device's current clock time with a clear-sky mood.
export function getFallbackGradient(): readonly [string, string, string] {
  const hour = new Date().getHours();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timeString = `2000-01-01T${pad(hour)}:00`;
  const isDay: 0 | 1 = hour >= 6 && hour < 20 ? 1 : 0;
  return getDynamicGradient(0, timeString, isDay);
}
