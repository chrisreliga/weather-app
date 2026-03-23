import { GeocodingResult } from '../types/weather';

// These types define what params each screen expects when navigated to.
// React Navigation uses these to give you full type safety — if you try to
// navigate to 'CityDetail' without passing a city, TypeScript will catch it.

export type SearchStackParamList = {
  Search: undefined;                  // no params needed
  CityDetail: { city: GeocodingResult }; // must pass a GeocodingResult object
};

export type HomeStackParamList = {
  Home: undefined;
};

export type RootTabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  SettingsTab: undefined;
};
