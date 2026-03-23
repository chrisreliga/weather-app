// Central design system for the app.
// Every screen pulls colors from here — change one value, it updates everywhere.

export const ORANGE = '#FF6500'; // vibrant/futuristic accent

// Dark mode palette (default)
export const dark = {
  gradientColors: ['#0f0f0f', '#1a1a1a', '#242424'] as const,
  card: 'rgba(255,255,255,0.08)',
  cardBorder: 'rgba(255,255,255,0.10)',
  textPrimary: '#FFFFFF',
  textSecondary: '#8A8A8A',
  accent: ORANGE,
  tabBar: '#0f0f0f',
  tabBarBorder: '#2a2a2a',
  inactive: '#444444',
};

// Light mode palette
export const light = {
  gradientColors: ['#FFFFFF', '#F5F5F5', '#EBEBEB'] as const,
  card: 'rgba(0,0,0,0.04)',
  cardBorder: 'rgba(0,0,0,0.08)',
  textPrimary: '#111111',
  textSecondary: '#666666',
  accent: ORANGE,
  tabBar: '#FFFFFF',
  tabBarBorder: '#E0E0E0',
  inactive: '#BBBBBB',
};

// TypeScript type for the theme shape — screens use this to stay type-safe
export type AppTheme = typeof dark;
