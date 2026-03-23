import { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { searchCities } from '../api/geocoding';
import { GeocodingResult } from '../types/weather';
import { useSavedCitiesStore } from '../store/savedCitiesStore';
import { useSettingsStore } from '../store/settingsStore';
import { dark, light, ORANGE } from '../theme/colors';
import { SearchStackParamList } from '../navigation/navigationTypes';

type SearchNavProp = NativeStackNavigationProp<SearchStackParamList, 'Search'>;

export default function SearchScreen() {
  const navigation = useNavigation<SearchNavProp>();
  const isDarkMode = useSettingsStore((state) => state.isDarkMode);
  const theme = isDarkMode ? dark : light;

  const { savedCities, removeCity } = useSavedCitiesStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Debounced live search — waits 300ms after the user stops typing before hitting the API.
  // This prevents firing a request on every single keystroke.
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const cities = await searchCities(query);
        setResults(cities);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    // Cleanup: if the user types again before 300ms, cancel the previous timer
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (city: GeocodingResult) => {
    Keyboard.dismiss();
    setQuery('');
    setResults([]);
    navigation.navigate('CityDetail', { city });
  };

  const showDropdown = query.trim().length > 0;

  return (
    <LinearGradient colors={theme.gradientColors} style={styles.gradient}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <SafeAreaView style={styles.safe} edges={['top']}>

        {/* ── Search Input Area ── */}
        {/* zIndex ensures the dropdown floats above the saved cities list */}
        <View style={styles.searchWrapper}>
          <View style={[styles.inputRow, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.input, { color: theme.textPrimary }]}
              placeholder="Search city…"
              placeholderTextColor={theme.textSecondary}
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              autoCapitalize="words"
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => { setQuery(''); setResults([]); }}>
                <Text style={[styles.clearBtn, { color: theme.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── Live Dropdown Results ── */}
          {showDropdown && (
            <View style={[styles.dropdown, { backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff', borderColor: theme.cardBorder }]}>
              {isSearching && (
                <View style={styles.dropdownLoading}>
                  <ActivityIndicator size="small" color={ORANGE} />
                </View>
              )}
              {!isSearching && results.length === 0 && (
                <Text style={[styles.dropdownEmpty, { color: theme.textSecondary }]}>No results found</Text>
              )}
              {results.map((city, index) => (
                <TouchableOpacity
                  key={city.id}
                  style={[
                    styles.dropdownRow,
                    { borderBottomColor: theme.cardBorder },
                    index === results.length - 1 && styles.dropdownRowLast,
                  ]}
                  onPress={() => handleSelect(city)}
                >
                  <View>
                    <Text style={[styles.dropdownCityName, { color: theme.textPrimary }]}>
                      {city.name}
                    </Text>
                    <Text style={[styles.dropdownCityMeta, { color: theme.textSecondary }]}>
                      {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                    </Text>
                  </View>
                  <Text style={[styles.dropdownArrow, { color: ORANGE }]}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* ── Saved Cities ── */}
        <ScrollView
          style={styles.savedScroll}
          contentContainerStyle={styles.savedContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {savedCities.length > 0 ? (
            <>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>SAVED CITIES</Text>
              {savedCities.map((city) => (
                <TouchableOpacity
                  key={city.id}
                  style={[styles.savedCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}
                  onPress={() => navigation.navigate('CityDetail', { city })}
                  activeOpacity={0.7}
                >
                  <View style={styles.savedCardLeft}>
                    <Text style={[styles.savedCityName, { color: theme.textPrimary }]}>{city.name}</Text>
                    <Text style={[styles.savedCityMeta, { color: theme.textSecondary }]}>
                      {city.admin1 ? `${city.admin1}, ` : ''}{city.country}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => removeCity(city.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.removeBtnText}>✕</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🌍</Text>
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No saved cities</Text>
              <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                Search for a city and save it to see it here
              </Text>
            </View>
          )}
        </ScrollView>

      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },

  // ── Search Input ──
  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    zIndex: 100, // dropdown must float above the content below
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchIcon: {
    fontSize: 16,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  clearBtn: {
    fontSize: 16,
    padding: 2,
  },

  // ── Dropdown ──
  dropdown: {
    position: 'absolute',
    top: 76,        // sits just below the input bar
    left: 16,
    right: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 200,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    // Shadow for Android
    elevation: 10,
  },
  dropdownLoading: {
    padding: 16,
    alignItems: 'center',
  },
  dropdownEmpty: {
    padding: 16,
    textAlign: 'center',
    fontSize: 14,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dropdownRowLast: {
    borderBottomWidth: 0,
  },
  dropdownCityName: {
    fontSize: 16,
    fontWeight: '600',
  },
  dropdownCityMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  dropdownArrow: {
    fontSize: 22,
    fontWeight: '300',
  },

  // ── Saved Cities ──
  savedScroll: {
    flex: 1,
  },
  savedContent: {
    padding: 16,
    paddingBottom: 32,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  savedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  savedCardLeft: {
    flex: 1,
  },
  savedCityName: {
    fontSize: 17,
    fontWeight: '600',
  },
  savedCityMeta: {
    fontSize: 13,
    marginTop: 3,
  },
  removeBtn: {
    padding: 4,
  },
  removeBtnText: {
    fontSize: 15,
    color: '#888',
  },

  // ── Empty State ──
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
