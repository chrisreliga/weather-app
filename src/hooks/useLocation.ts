import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

// This is the shape of what our hook gives back to whoever calls it.
interface LocationState {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
}

export function useLocation(): LocationState {
  // useState stores a piece of data inside a component (or hook).
  // The value on the left is the current value; the function on the right updates it.
  const [state, setState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });

  // useEffect runs code after the component first appears on screen.
  // The empty array [] at the end means "only run this once, not on every re-render".
  useEffect(() => {
    async function getLocation() {
      // Ask the user for permission to access their location.
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setState({
          latitude: null,
          longitude: null,
          error: 'Location permission was denied.',
          loading: false,
        });
        return;
      }

      // Permission granted — get the actual coordinates.
      const location = await Location.getCurrentPositionAsync({});
      setState({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        error: null,
        loading: false,
      });
    }

    getLocation();
  }, []);

  return state;
}
