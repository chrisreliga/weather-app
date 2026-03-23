import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useSettingsStore } from '../store/settingsStore';
import { dark, light, ORANGE } from '../theme/colors';

export default function SettingsScreen() {
  const { unit, setUnit, isDarkMode, toggleDarkMode } = useSettingsStore();
  const theme = isDarkMode ? dark : light;

  return (
    <LinearGradient colors={theme.gradientColors} style={styles.gradient}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <SafeAreaView style={styles.safe} edges={['top']}>

        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>Settings</Text>

        {/* ── Appearance Section ── */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>APPEARANCE</Text>

        {/* Dark Mode row */}
        <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🌙</Text>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Dark Mode</Text>
          </View>
          {/* Switch is the native iOS/Android toggle component */}
          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: '#ccc', true: ORANGE }}
            thumbColor="#ffffff"
          />
        </View>

        {/* ── Units Section ── */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>UNITS</Text>

        {/* Temperature Unit row */}
        <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🌡️</Text>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Temperature</Text>
          </View>
          {/* Segmented toggle — two buttons, the active one gets the orange fill */}
          <View style={[styles.segmented, { backgroundColor: isDarkMode ? '#2a2a2a' : '#e0e0e0' }]}>
            <TouchableOpacity
              style={[styles.segmentBtn, unit === 'C' && { backgroundColor: ORANGE }]}
              onPress={() => setUnit('C')}
            >
              <Text style={[styles.segmentLabel, { color: unit === 'C' ? '#fff' : theme.textSecondary }]}>°C</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segmentBtn, unit === 'F' && { backgroundColor: ORANGE }]}
              onPress={() => setUnit('F')}
            >
              <Text style={[styles.segmentLabel, { color: unit === 'F' ? '#fff' : theme.textSecondary }]}>°F</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── About Section ── */}
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>ABOUT</Text>

        <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>🌤️</Text>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Weather data</Text>
          </View>
          <Text style={[styles.rowValue, { color: theme.textSecondary }]}>Open-Meteo</Text>
        </View>

        <View style={[styles.row, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
          <View style={styles.rowLeft}>
            <Text style={styles.rowIcon}>📷</Text>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>City photos</Text>
          </View>
          <Text style={[styles.rowValue, { color: theme.textSecondary }]}>Unsplash</Text>
        </View>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1, padding: 16 },

  screenTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 28,
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowIcon: {
    fontSize: 20,
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  rowValue: {
    fontSize: 14,
  },

  // ── Segmented Control ──
  segmented: {
    flexDirection: 'row',
    borderRadius: 10,
    padding: 3,
    gap: 3,
  },
  segmentBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  segmentLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
