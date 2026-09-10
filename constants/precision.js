/**
 * Precision HR Design Tokens
 * Source: stitch_minimalist_hrms_design/precision_hr/DESIGN.md
 *
 * Brand personality: Utilitarian, Disciplined, Trustworthy.
 * Style: Minimalist / Modern Corporate — Action Emerald + Soft Grays.
 *
 * BRAND DIRECTIVE (client-mandated): GREEN is the brand accent across the
 * entire HRMS experience. All primary / container / tint tokens use the
 * emerald family (matching the oklch accent in global.css). The previous
 * blue palette has been fully retired — no blue tokens remain.
 *
 * These hex values mirror the CSS vars in global.css so that inline
 * styles can use the same palette as uniwind classes.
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
  surfaceTint: '#10b981',  // emerald-500 — matches oklch(58% 0.158 150) accent
  surfaceVariant: '#e0e3e5',
  surfaceBorder: '#E2E8F0',

  // Text aliases (Precision HR)
  textPrimary: '#0F172A',
  textSecondary: '#475569',

  // Primary — BRAND GREEN (emerald family, matches global.css --accent)
  primary: '#059669',         // emerald-600 — the brand action color
  primaryContainer: '#10b981', // emerald-500 — slightly brighter for containers
  onPrimary: '#ffffff',
  onPrimaryContainer: '#064e3b', // emerald-900 — dark text on green container
  primaryFixed: '#d1fae5',    // emerald-100
  primaryFixedDim: '#a7f3d0', // emerald-200
  onPrimaryFixed: '#064e3b',  // emerald-900
  onPrimaryFixedVariant: '#047857', // emerald-700

  // Secondary (Soft Slate — neutral, NOT blue)
  secondary: '#505f76',
  secondaryContainer: '#e2e8f0', // neutral slate
  onSecondary: '#ffffff',
  onSecondaryContainer: '#54647a',
  secondaryFixed: '#e2e8f0',
  secondaryFixedDim: '#cbd5e1',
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
  statusSuccess: '#10B981',  // emerald-500
  statusWarning: '#F59E0B',
  statusDanger: '#EF4444',
  statusInfo: '#059669',     // was blue #3B82F6 — now brand emerald

  inversePrimary: '#a7f3d0', // emerald-200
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
  surfaceTint: '#34d399',  // emerald-400 — dark mode surface tint
  surfaceVariant: '#2a3647',
  surfaceBorder: '#222c3d',

  // Text aliases
  textPrimary: '#F1F5F9',
  textSecondary: '#94a3b8',

  // Primary — BRAND GREEN (brighter emerald for dark mode)
  primary: '#34d399',         // emerald-400 — glows against charcoal
  primaryContainer: '#047857', // emerald-700 — deep green container
  onPrimary: '#064e3b',       // emerald-900
  onPrimaryContainer: '#d1fae5', // emerald-100 — light text on green
  primaryFixed: '#d1fae5',
  primaryFixedDim: '#a7f3d0',
  onPrimaryFixed: '#064e3b',
  onPrimaryFixedVariant: '#047857',

  // Secondary (neutral slate — NOT blue)
  secondary: '#a8b9d0',
  secondaryContainer: '#2c3a4f',
  onSecondary: '#0b1c30',
  onSecondaryContainer: '#c3d4ee',
  secondaryFixed: '#e2e8f0',
  secondaryFixedDim: '#cbd5e1',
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
  statusSuccess: '#34D399',  // emerald-400
  statusWarning: '#FBBF24',
  statusDanger: '#F87171',
  statusInfo: '#34D399',     // was blue #60A5FA — now brand emerald

  inversePrimary: '#059669', // emerald-600
};

// Backward compatibility aliases — keep emerald import path working.
export const EmeraldLight = PrecisionLight;
export const EmeraldDark = PrecisionDark;
