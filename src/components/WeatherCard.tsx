import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { TemperatureUnit } from '../types/weather';
import { getWeatherInfo, getWeatherEmoji } from '../utils/weatherCodes';
import { formatTemp, formatCityTime } from '../utils/formatters';

interface WeatherCardProps {
  cityDisplayName: string;
  photoUrl: string | null;
  weatherCode: number;
  isDay: 0 | 1;
  temperature: number;
  windspeed: number;
  timezone: string;
  unit: TemperatureUnit;
  dynamicGradient: readonly string[];
}

const TEXT_SHADOW = {
  textShadowColor: 'rgba(0,0,0,0.55)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 5,
};

export default function WeatherCard({
  cityDisplayName,
  photoUrl,
  weatherCode,
  isDay,
  temperature,
  windspeed,
  timezone,
  unit,
  dynamicGradient,
}: WeatherCardProps) {
  const { label, icon } = getWeatherInfo(weatherCode, isDay);

  return (
    <View style={styles.weatherCard}>
      {photoUrl ? (
        <Image source={{ uri: photoUrl }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      ) : (
        <>
          <LinearGradient
            colors={[dynamicGradient[2], dynamicGradient[1], dynamicGradient[0]]}
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.emojiWrap}>
            <Text style={styles.weatherEmoji}>
              {getWeatherEmoji(weatherCode, isDay)}
            </Text>
          </View>
        </>
      )}

      <LinearGradient
        colors={
          photoUrl
            ? ['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.82)']
            : ['rgba(0,0,0,0.0)', 'rgba(0,0,0,0.40)']
        }
        style={styles.cardOverlay}
      >
        <Text style={styles.cardCity}>{cityDisplayName}</Text>
        <Text style={styles.cardTemp}>{formatTemp(temperature, unit)}</Text>
        <View style={styles.cardConditionRow}>
          <MaterialCommunityIcons name={icon as any} size={22} color="rgba(255,255,255,0.9)" />
          <Text style={styles.cardCondition}>{label}</Text>
        </View>
        <View style={styles.cardWindRow}>
          <MaterialCommunityIcons name="weather-windy" size={15} color="rgba(255,255,255,0.6)" />
          <Text style={styles.cardWind}> {unit === 'F' ? `${Math.round(windspeed * 0.621371)} mph` : `${Math.round(windspeed)} km/h`}</Text>
        </View>
        <Text style={styles.cardTime}>{formatCityTime(timezone)}</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  weatherCard: {
    height: 300,
    borderRadius: 24,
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
  cardCondition: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.88)',
    fontWeight: '500',
  },
  cardWindRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardWind: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },
  cardTime: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
  },
});
