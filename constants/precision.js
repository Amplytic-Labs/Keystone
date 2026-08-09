/**
 * Precision HR Design Tokens
 * Source: stitch_minimalist_hrms_design/precision_hr/DESIGN.md
 *
 * Brand personality: Utilitarian, Disciplined, Trustworthy.
 * Style: Minimalist / Modern Corporate — Action Blue + Soft Grays.
 * These hex values mirror the CSS vars in global.css so that inline
 * styles can use the same palette as NativeWind classes.
 */

export const PrecisionLight = {
  // Surfaces
  background: '#f7f9fb',
  surface: '#f7f9fb',
  surfaceDim: '#d8dadc',
  surfaceBright: '#f7f9fb',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f2f4f6',
  surfaceContainer: '#eceef0',
  surfaceContainerHigh: '#e6e8ea',
  surfaceContainerHighest: '#e0e3e5',
  onSurface: '#191c1e',
  onSurfaceVariant: '#434655',
  inverseSurface: '#2d3133',
  inverseOnSurface: '#eff1f3',
  surfaceTint: '#0053db',
  surfaceVariant: '#e0e3e5',
  surfaceBorder: '#E2E8F0',

  // Text aliases (Precision HR)
  textPrimary: '#0F172A',
  textSecondary: '#475569',

  // Primary (Action Blue)
  primary: '#004ac6',
  primaryContainer: '#2563eb',
  onPrimary: '#ffffff',
  onPrimaryContainer: '#eeefff',
  primaryFixed: '#dbe1ff',
  primaryFixedDim: '#b4c5ff',
  onPrimaryFixed: '#00174b',
  onPrimaryFixedVariant: '#003ea8',

  // Secondary (Soft Slate Blue)
  secondary: '#505f76',
  secondaryContainer: '#d0e1fb',
  onSecondary: '#ffffff',
  onSecondaryContainer: '#54647a',
  secondaryFixed: '#d3e4fe',
  secondaryFixedDim: '#b7c8e1',
  onSecondaryFixed: '#0b1c30',
  onSecondaryFixedVariant: '#38485d',

  // Tertiary (Burnt Orange)
  tertiary: '#943700',
  tertiaryContainer: '#bc4800',
  onTertiary: '#ffffff',
  onTertiaryContainer: '#ffede6',
  tertiaryFixed: '#ffdbcd',
  tertiaryFixedDim: '#ffb596',
  onTertiaryFixed: '#360f00',
  onTertiaryFixedVariant: '#7d2d00',

  // Error
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  onErrorContainer: '#93000a',

  // Outline
  outline: '#737686',
  outlineVariant: '#c3c6d7',

  // Status colors (functional signals)
  statusSuccess: '#10B981',
  statusWarning: '#F59E0B',
  statusDanger: '#EF4444',
  statusInfo: '#3B82F6',

  inversePrimary: '#b4c5ff',
};

export const PrecisionDark = {
  // Surfaces — deep twilight navy
  background: '#0f1419',
  surface: '#0f1419',
  surfaceDim: '#0f1419',
  surfaceBright: '#1a2230',
  surfaceContainerLowest: '#0a0e13',
  surfaceContainerLow: '#141a22',
  surfaceContainer: '#1a2230',
  surfaceContainerHigh: '#222c3d',
  surfaceContainerHighest: '#2a3647',
  onSurface: '#e8eef5',
  onSurfaceVariant: '#a3b1c4',
  inverseSurface: '#f7f9fb',
  inverseOnSurface: '#191c1e',
  surfaceTint: '#b4c5ff',
  surfaceVariant: '#2a3647',
  surfaceBorder: '#222c3d',

  // Text aliases
  textPrimary: '#F1F5F9',
  textSecondary: '#94a3b8',

  // Primary — bright azure glow
  primary: '#5b8def',
  primaryContainer: '#1d4ed8',
  onPrimary: '#00174b',
  onPrimaryContainer: '#dbe5ff',
  primaryFixed: '#dbe1ff',
  primaryFixedDim: '#b4c5ff',
  onPrimaryFixed: '#00174b',
  onPrimaryFixedVariant: '#003ea8',

  // Secondary
  secondary: '#a8b9d0',
  secondaryContainer: '#2c3a4f',
  onSecondary: '#0b1c30',
  onSecondaryContainer: '#c3d4ee',
  secondaryFixed: '#d3e4fe',
  secondaryFixedDim: '#b7c8e1',
  onSecondaryFixed: '#0b1c30',
  onSecondaryFixedVariant: '#38485d',

  // Tertiary
  tertiary: '#ff9b6b',
  tertiaryContainer: '#7d2d00',
  onTertiary: '#360f00',
  onTertiaryContainer: '#ffdbcd',
  tertiaryFixed: '#ffdbcd',
  tertiaryFixedDim: '#ffb596',
  onTertiaryFixed: '#360f00',
  onTertiaryFixedVariant: '#7d2d00',

  // Error
  error: '#ffb4ab',
  errorContainer: '#93000a',
  onError: '#690005',
  onErrorContainer: '#ffdad6',

  // Outline
  outline: '#8d99af',
  outlineVariant: '#44505f',

  // Status colors (slightly brighter for dark mode)
  statusSuccess: '#34D399',
  statusWarning: '#FBBF24',
  statusDanger: '#F87171',
  statusInfo: '#60A5FA',

  inversePrimary: '#004ac6',
};

// Backward compatibility aliases — keep emerald import path working.
export const EmeraldLight = PrecisionLight;
export const EmeraldDark = PrecisionDark;
