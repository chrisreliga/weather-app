export type WeatherCode = number;

export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: WeatherCode;
  is_day: 0 | 1; // 0 = night, 1 = day
  time: string;
}

export interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  weathercode: WeatherCode[];
  precipitation_probability: number[];
}

// Each field is a parallel array — index 0 of time[] aligns with index 0 of all other fields
export interface DailyForecast {
  time: string[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  weathercode: WeatherCode[];
  precipitation_probability_max: number[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current_weather: CurrentWeather;
  hourly: HourlyForecast;
  daily: DailyForecast;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code: string;
  admin1?: string;
}

export interface GeocodingResponse {
  results: GeocodingResult[];
}

export type TemperatureUnit = "C" | "F";

export interface RecentSearch {
  id: number;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}
