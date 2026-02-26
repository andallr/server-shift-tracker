/**
 * App-wide design tokens.
 * Dark, OLED-friendly theme for restaurant use.
 */
export const Colors = {
  // Backgrounds
  background: '#0A0A0A',      // OLED black
  surface: '#161616',         // Elevated card surface
  surfaceHigh: '#222222',     // Higher elevation surface

  // Accent
  gold: '#F5A623',            // Primary accent — money/premium
  goldDim: '#B87A1A',         // Muted gold for secondary text

  // Semantic
  success: '#34C759',         // Green — clock in, great shifts
  danger: '#FF3B30',          // Red — clock out, destructive actions
  warning: '#FFD60A',         // Yellow — below-average shifts

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#AAAAAA',
  textMuted: '#666666',

  // Border
  border: '#2A2A2A',
  borderHigh: '#383838',

  // Tab bar
  tabActive: '#F5A623',
  tabInactive: '#555555',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FontSize = {
  tiny: 11,
  small: 13,
  body: 16,
  title: 20,
  headline: 28,
  display: 48,
  hero: 64,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;
