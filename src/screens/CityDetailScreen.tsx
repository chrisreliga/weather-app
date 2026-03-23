import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useWeather } from '../hooks/useWeather';
import { useCityPhoto } from '../hooks/useCityPhoto';
import { useSavedCitiesStore } from '../store/savedCitiesStore';
import { useSettingsStore } from '../store/settingsStore';
import { getHourlySlice } from '../utils/formatters';
import WeatherCard from '../components/WeatherCard';
import WeatherDisplay from '../components/WeatherDisplay';
import { dark, light, ORANGE } from '../theme/colors';
import { getDynamicGradient, getFallbackGradient } from '../utils/dynamicTheme';
import { SearchStackParamList } from '../navigation/navigationTypes';

type CityDetailRoute = RouteProp<SearchStackParamList, 'CityDetail'>;

export default function CityDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<CityDetailRoute>();
  const { city } = route.params;

  const isDarkMode = useSettingsStore((state) => state.isDarkMode);
  const unit = useSettingsStore((state) => state.unit);
  const theme = isDarkMode ? dark : light;

  const { addCity, removeCity, isSaved } = useSavedCitiesStore();
  const saved = isSaved(city.id);

  const { data: weather, isLoading, error, refetch } = useWeather(city.latitude, city.longitude);
  const { data: cityPhotoUrl } = useCityPhoto(city.name, city.latitude, city.longitude);
  const photoUrl = cityPhotoUrl ?? null;

  const toggleSave = () => {
    if (saved) removeCity(city.id);
    else addCity(city);
  };

  // ── Loading ────────────────────────────────────────────────
  if (isLoading) {
    return (
      <LinearGradient colors={getFallbackGradient()} style={styles.gradient}>
        <StatusBar style="light" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={ORANGE} />
          <Text style={styles.loadingText}>Fetching weather…</Text>
        </View>
      </LinearGradient>
    );
  }

  // ── Error ──────────────────────────────────────────────────
  if (error || !weather) {
    return (
      <LinearGradient colors={getFallbackGradient()} style={styles.gradient}>
        <StatusBar style="light" />
        <View style={styles.centered}>
          <Text style={styles.errorText}>⚠️ Could not load weather data.</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  // ── Data ready ────────────────────────────────────────────
  const current = weather.current_weather;
  const daily = weather.daily;
  const hourlySlice = getHourlySlice(weather.hourly);
  const dynamicGradient = getDynamicGradient(current.weathercode, current.time, current.is_day);

  return (
    <LinearGradient colors={dynamicGradient} style={styles.gradient}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Top Bar: Back + Save ── */}
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backText}>‹ Back</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleSave} style={styles.saveBtn}>
              <Text style={[styles.saveBtnText, { color: saved ? ORANGE : 'rgba(255,255,255,0.6)' }]}>
                {saved ? '♥ Saved' : '♡ Save'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* ── Widget 1: Current Weather Card ── */}
          <WeatherCard
            cityDisplayName={`${city.name}${city.admin1 ? `, ${city.admin1}` : ''}`}
            photoUrl={photoUrl}
            weatherCode={current.weathercode}
            isDay={current.is_day}
            temperature={current.temperature}
            windspeed={current.windspeed}
            timezone={weather.timezone}
            unit={unit}
            dynamicGradient={dynamicGradient}
          />

          {/* ── Hourly + 7-Day Forecast ── */}
          <WeatherDisplay hourlySlice={hourlySlice} daily={daily} unit={unit} theme={theme} />

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const TEXT_SHADOW = {
  textShadowColor: 'rgba(0,0,0,0.55)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 5,
};

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText: { marginTop: 14, fontSize: 16, color: 'rgba(255,255,255,0.7)', ...TEXT_SHADOW },
  errorText: { fontSize: 16, color: 'rgba(255,255,255,0.8)', textAlign: 'center', ...TEXT_SHADOW },
  scroll: { padding: 16, paddingBottom: 100 },

  // ── Top Bar ────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backBtn: { padding: 4 },
  backText: { fontSize: 18, fontWeight: '500', color: '#FFFFFF', ...TEXT_SHADOW },
  saveBtn: { padding: 4 },
  saveBtnText: { fontSize: 16, fontWeight: '600' },

  // ── Retry ──────────────────────────────────────────────────
  retryBtn: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: ORANGE,
  },
  retryText: {
    fontSize: 15,
    fontWeight: '600',
    color: ORANGE,
  },
});
