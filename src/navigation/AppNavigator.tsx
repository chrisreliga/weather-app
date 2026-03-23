import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import CityDetailScreen from '../screens/CityDetailScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useSettingsStore } from '../store/settingsStore';
import { dark, light, ORANGE } from '../theme/colors';
import { HomeStackParamList, SearchStackParamList, RootTabParamList } from './navigationTypes';

// A "Stack" navigator lets you push screens on top of each other.
// We use one for the Search tab so CityDetail can slide in over Search.
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const SearchStack = createNativeStackNavigator<SearchStackParamList>();

// A "Tab" navigator renders the bottom tab bar.
const Tab = createBottomTabNavigator<RootTabParamList>();

function HomeStackNavigator() {
  // headerShown: false — we build our own layout inside HomeScreen
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
    </HomeStack.Navigator>
  );
}

function SearchStackNavigator() {
  // headerShown: false — we draw custom back/save buttons inside each screen
  return (
    <SearchStack.Navigator screenOptions={{ headerShown: false }}>
      <SearchStack.Screen name="Search" component={SearchScreen} />
      <SearchStack.Screen name="CityDetail" component={CityDetailScreen} />
    </SearchStack.Navigator>
  );
}

// NavigationContainer is the root wrapper — every app using React Navigation needs this.
export default function AppNavigator() {
  // Read dark mode from the store so the tab bar updates when the user toggles it
  const isDarkMode = useSettingsStore((state) => state.isDarkMode);
  const theme = isDarkMode ? dark : light;

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,

          // Tab bar icon — Ionicons gives us clean native-looking icons
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'HomeTab') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'SearchTab') {
              iconName = focused ? 'search' : 'search-outline';
            } else {
              iconName = focused ? 'settings' : 'settings-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },

          // Active tab uses our orange accent; inactive uses the muted theme grey
          tabBarActiveTintColor: ORANGE,
          tabBarInactiveTintColor: theme.inactive,

          // Floating transparent tab bar with heavy blur behind it
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            elevation: 0,
          },
          tabBarBackground: () => (
            <BlurView
              intensity={85}
              tint={isDarkMode ? 'dark' : 'light'}
              style={StyleSheet.absoluteFillObject}
            />
          ),
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        })}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeStackNavigator}
          options={{ tabBarLabel: 'Home' }}
        />
        <Tab.Screen
          name="SearchTab"
          component={SearchStackNavigator}
          options={{ tabBarLabel: 'Search' }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{ tabBarLabel: 'Settings' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
