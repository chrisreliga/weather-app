import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import HourlySlider from './HourlySlider';
import { getWeatherEmoji } from '../utils/weatherCodes';
import { formatTemp } from '../utils/formatters';
import { TemperatureUnit, DailyForecast } from '../types/weather';
import { ORANGE } from '../theme/colors';

interface HourPoint {
  time: string;
  temperature: number;
  weathercode: number;
}

interface Props {
  hourlySlice: HourPoint[];
  daily: DailyForecast;
  unit: TemperatureUnit;
  theme: { textSecondary: string };
}

const TEXT_SHADOW = {
  textShadowColor: 'rgba(0,0,0,0.55)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 5,
};

export default function WeatherDisplay({ hourlySlice, daily, unit, theme }: Props) {
  return (
    <>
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
    </>
  );
}

const styles = StyleSheet.create({
  // ── Hourly ────────────────────────────────────────────────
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
