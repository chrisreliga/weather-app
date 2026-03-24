# Weather Dashboard

A cross-platform weather app built with React Native and Expo. Shows real-time conditions, an interactive hourly forecast slider, and a 7-day outlook — all wrapped in a dynamic UI that adapts its color palette to the current time of day and weather conditions.

---

## Features

- **Current conditions** — temperature, wind speed, weather icon, and local city time
- **Dynamic gradients** — full-screen background shifts based on time of day and weather (dawn, midday, sunset, stormy, etc.)
- **City photos** — Unsplash background images per city, with a smart fallback to the nearest major city when photo coverage is sparse
- **Hourly slider** — drag-based gesture component showing the next 12 hours
- **7-day forecast** — horizontal scrollable pill cards with high/low temps and rain probability
- **Search & save** — search any city worldwide, save favorites for quick access
- **Dark / light mode** — persisted across sessions
- **°C / °F toggle** — unit preference persisted via AsyncStorage
- **Pull to refresh** — re-fetches live weather data on demand

---

## Tech Stack

| Area | Library |
|---|---|
| Framework | React Native 0.81 / Expo 54 |
| Language | TypeScript |
| Navigation | React Navigation (bottom tabs + native stack) |
| Data fetching | TanStack Query v5 |
| State management | Zustand |
| Persistence | AsyncStorage |
| UI | expo-linear-gradient, expo-blur, @expo/vector-icons |
| Weather API | Open-Meteo (free, no key required) |
| Photos API | Unsplash |
| Reverse geocoding | Expo Location + Nominatim |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your phone, or an iOS/Android simulator

### Install

```bash
npm install
```

### Environment Variables

Create a `.env` file in the root:

```
EXPO_PUBLIC_UNSPLASH_ACCESS_KEY=your_unsplash_access_key
```

Get a free key at [unsplash.com/developers](https://unsplash.com/developers). The app runs without it — city cards will fall back to weather-condition gradients instead of photos.

### Run

```bash
npx expo start
```

Scan the QR code with Expo Go, or press `i` for iOS simulator / `a` for Android.

---

## Project Structure

```
src/
├── api/            # Fetch functions (weather, geocoding, photos)
├── components/     # WeatherCard, WeatherDisplay, HourlySlider
├── hooks/          # useWeather, useLocation, useCityName, useCityPhoto
├── navigation/     # AppNavigator, type definitions
├── screens/        # Home, Search, CityDetail, Settings
├── store/          # Zustand stores (settings, saved cities)
├── theme/          # Color system (dark/light palettes)
├── types/          # Shared TypeScript interfaces
└── utils/          # Formatters, weather codes, dynamic gradient logic
```

---

## APIs

- **[Open-Meteo](https://open-meteo.com/)** — weather + geocoding (free, no key required)
- **[Unsplash](https://unsplash.com/developers)** — city background photos (free tier: 50 req/hr)
- **[Nominatim](https://nominatim.openstreetmap.org/)** — nearest major city lookup for photo fallback
