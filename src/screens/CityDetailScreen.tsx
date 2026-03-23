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
import { BlurView } from 'expo-blur';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { useWeather } from '../hooks/useWeather';
import { useCityPhoto } from '../hooks/useCityPhoto';
import { useSavedCitiesStore } from '../store/savedCitiesStore';
import { useSettingsStore } from '../store/settingsStore';
import { getWeatherEmoji } from '../utils/weatherCodes';
import { formatTemp, getHourlySlice } from '../utils/formatters';
import HourlySlider from '../components/HourlySlider';
import WeatherCard from '../components/WeatherCard';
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

  const { data: weather, isLoading, error } = useWeather(city.latitude, city.longitude);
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

          {/* ── Hourly Forecast (glass slider) ── */}
          <View style={styles.hourlySection}>
            <Text style={styles.hourlyLabel}>HOURLY FORECAST</Text>
            <HourlySlider hours={hourlySlice.slice(0, 12)} unit={unit} />
          </View>

          {/* ── 7-Day Forecast (swipeable pills) ── */}
          <View style={styles.forecastSection}>
            <Text style={[styles.forecastLabel, { color: theme.textSecondary }]}>7-DAY FORECAST</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pillsRow}
            >
              {daily.time.map((dateString, index) => {
                const isToday = index === 0;
                const dayNum = parseInt(dateString.split('-')[2], 10);
                const date = new Date(dateString + 'T12:00:00');
                const weekday = isToday
                  ? 'TODAY'
                  : date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
                const rain = daily.precipitation_probability_max[index];
                return (
                  <View key={dateString} style={styles.dayPill}>
                    <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFillObject} />
                    <View
                      style={[styles.pillBorder, isToday && styles.pillBorderToday]}
                      pointerEvents="none"
                    />
                    <Text style={[styles.pillWeekday, isToday && styles.pillAccent]}>{weekday}</Text>
                    <Text style={[styles.pillDate, isToday && styles.pillAccent]}>{dayNum}</Text>
                    <Text style={styles.pillEmoji}>{getWeatherEmoji(daily.weathercode[index])}</Text>
                    <Text style={styles.pillMaxTemp}>{formatTemp(daily.temperature_2m_max[index], unit)}</Text>
                    <Text style={styles.pillMinTemp}>{formatTemp(daily.temperature_2m_min[index], unit)}</Text>
                    {rain > 0 && <Text style={styles.pillRain}>💧{rain}%</Text>}
                  </View>
                );
              })}
            </ScrollView>
          </View>

        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const CARD_RADIUS = 24;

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

  // ── Weather Card ───────────────────────────────────────────
  weatherCard: {
    height: 300,
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
    marginBottom: 20,
  },
  emojiWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weatherEmoji: {
    fontSize: 100,
  },
  cardOverlay: {
    flex: 1,
    padding: 24,
    justifyContent: 'flex-end',
  },
  cardCity: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    ...TEXT_SHADOW,
  },
  cardTemp: {
    fontSize: 76,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 84,
  },
  cardConditionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 10,
    gap: 7,
  },
  cardCondition: { fontSize: 18, color: 'rgba(255,255,255,0.88)', fontWeight: '500' },
  cardWindRow: { flexDirection: 'row', alignItems: 'center' },
  cardWind: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
  cardTime: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
  },

  // ── Hourly ─────────────────────────────────────────────────
  hourlySection: { marginBottom: 4 },
  hourlyLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 12,
    marginLeft: 4,
    ...TEXT_SHADOW,
  },

  // ── 7-Day Forecast Pills ───────────────────────────────────
  forecastSection: { marginBottom: 14 },
  forecastLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
    marginLeft: 4,
    textTransform: 'uppercase',
    ...TEXT_SHADOW,
  },
  pillsRow: { gap: 8, paddingHorizontal: 2, paddingBottom: 4 },
  dayPill: {
    width: 82,
    borderRadius: 28,
    overflow: 'hidden',
    paddingVertical: 16,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 5,
  },
  pillBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  pillBorderToday: { borderColor: 'rgba(255,101,0,0.55)' },
  pillAccent: { color: ORANGE },
  pillWeekday: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.5)',
  },
  pillDate: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 18,
  },
  pillEmoji: { fontSize: 26, lineHeight: 32 },
  pillMaxTemp: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 22,
    color: '#FFFFFF',
  },
  pillMinTemp: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
  },
  pillRain: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 1,
  },
});
