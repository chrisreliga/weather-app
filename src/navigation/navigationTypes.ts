import { GeocodingResult } from '../types/weather';

export type SearchStackParamList = {
  Search: undefined;
  CityDetail: { city: GeocodingResult };
};

export type HomeStackParamList = {
  Home: undefined;
};

export type RootTabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  SettingsTab: undefined;
};
