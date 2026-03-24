import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

interface CityLocation {
  cityName: string | null;
  regionName: string | null;
}

export function useCityName(latitude: number | null, longitude: number | null): CityLocation {
  const [cityName, setCityName] = useState<string | null>(null);
  const [regionName, setRegionName] = useState<string | null>(null);

  useEffect(() => {
    if (latitude === null || longitude === null) return;

    Location.reverseGeocodeAsync({ latitude, longitude })
      .then((results) => {
        if (results.length > 0) {
          const r = results[0];
          setCityName(r.city ?? r.subregion ?? r.region ?? null);
          setRegionName(r.region ?? null);
        }
      })
      .catch(() => {
        setCityName(null);
        setRegionName(null);
      });
  }, [latitude, longitude]);

  return { cityName, regionName };
}
