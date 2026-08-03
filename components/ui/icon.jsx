/**
 * Icon — Unified Iconify-style icon component
 *
 * Uses @react-native-vector-icons scoped packages (modern Expo Go way).
 * Icons load dynamically at runtime via expo-font — no native build needed.
 *
 * Usage:
 *   <Icon icon="material-community:home" size={24} color="#333" />
 *   <Icon icon="material:arrow-back" size={20} />
 *   <Icon icon="home" />  ← defaults to material-community
 *
 * Supported providers (colon-separated prefix):
 *   material            → MaterialIcons
 *   material-community  → MaterialDesignIcons  (DEFAULT)
 *   mdi                 → MaterialDesignIcons  (alias)
 *
 * Note: Only providers with installed scoped packages are available.
 * Add more @react-native-vector-icons/* packages as needed and update
 * the PROVIDERS map below.
 *
 * Props:
 *   icon   — "provider:name" or just "name" (defaults to material-community)
 *   size   — icon size in px (default 24)
 *   color  — icon color string
 *   ...rest — passed to the underlying vector icon component
 */

import React from 'react';

// ─── Scoped vector-icon providers (modern Expo Go compatible) ──────────────
// Each import triggers runtime font loading via expo-font — no native linking
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';

// ─── Provider registry ──────────────────────────────────────────────────────
const PROVIDERS = {
  'material':            MaterialIcons,
  'material-community':  MaterialDesignIcons,
  'mdi':                 MaterialDesignIcons,
};

const DEFAULT_PROVIDER = 'material-community';

// ─── Parse "provider:name" string ───────────────────────────────────────────
function parseIconString(iconStr) {
  const colonIndex = iconStr.indexOf(':');
  if (colonIndex === -1) {
    return { provider: DEFAULT_PROVIDER, name: iconStr };
  }
  return {
    provider: iconStr.slice(0, colonIndex).toLowerCase(),
    name: iconStr.slice(colonIndex + 1),
  };
}

// ─── Icon Component ─────────────────────────────────────────────────────────
function Icon({ icon, size = 24, color, ...rest }) {
  if (!icon) return null;

  const { provider, name } = parseIconString(icon);
  const ProviderComp = PROVIDERS[provider];

  if (!ProviderComp) {
    console.warn(
      `[Icon] provider "${provider}" not found. Available: ${Object.keys(PROVIDERS).join(', ')}`
    );
    return (
      <MaterialDesignIcons
        name="help-circle-outline"
        size={size}
        color={color}
      />
    );
  }

  return <ProviderComp name={name} size={size} color={color} {...rest} />;
}

export { Icon };
