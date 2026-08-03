/**
 * Icon — Unified Iconify-style icon component
 *
 * Uses @react-native-vector-icons scoped packages (modern Expo Go way).
 * Each icon pack loads its font dynamically at runtime via expo-font —
 * no native build or linking required.
 *
 * Usage:
 *   <Icon icon="material-community:home" size={24} color="#333" />
 *   <Icon icon="material:arrow-back" size={20} />
 *   <Icon icon="ion:notifications" size={20} />
 *   <Icon icon="feather:menu" />
 *   <Icon icon="fa:rocket" />
 *   <Icon icon="home" />  ← defaults to material-community
 *
 * Supported providers (colon-separated prefix):
 *   material            → MaterialIcons
 *   material-community  → MaterialDesignIcons  (DEFAULT)
 *   mdi                 → MaterialDesignIcons  (alias)
 *   fa                  → FontAwesome
 *   fa5                 → FontAwesome5
 *   fa6                 → FontAwesome6
 *   ion                 → Ionicons
 *   feather             → Feather
 *   ant                 → AntDesign
 *   entypo              → Entypo
 *   foundation          → Foundation
 *   evil                → EvilIcons
 *   oct                 → Octicons
 *   simple-line         → SimpleLineIcons
 *   fontisto            → Fontisto
 *
 * Props:
 *   icon   — "provider:name" or just "name" (defaults to material-community)
 *   size   — icon size in px (default 24)
 *   color  — icon color string
 *   ...rest — passed to the underlying vector icon component
 */

import React from 'react';

// ─── All icon families — @react-native-vector-icons scoped packages ───────
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Feather } from '@react-native-vector-icons/feather';
import { AntDesign } from '@react-native-vector-icons/ant-design';
import { Entypo } from '@react-native-vector-icons/entypo';
import { Foundation } from '@react-native-vector-icons/foundation';
import { EvilIcons } from '@react-native-vector-icons/evil-icons';
import { Octicons } from '@react-native-vector-icons/octicons';
import { SimpleLineIcons } from '@react-native-vector-icons/simple-line-icons';
import { Fontisto } from '@react-native-vector-icons/fontisto';

// ─── Provider registry ──────────────────────────────────────────────────────
const PROVIDERS = {
  'material':            MaterialIcons,
  'material-community':  MaterialDesignIcons,
  'mdi':                 MaterialDesignIcons,
  'fa':                  FontAwesome,
  'fa5':                 FontAwesome5,
  'fa6':                 FontAwesome6,
  'ion':                 Ionicons,
  'ionicons':            Ionicons,
  'feather':             Feather,
  'ant':                 AntDesign,
  'antdesign':           AntDesign,
  'entypo':              Entypo,
  'foundation':          Foundation,
  'evil':                EvilIcons,
  'oct':                 Octicons,
  'octicon':             Octicons,
  'simple-line':         SimpleLineIcons,
  'fontisto':            Fontisto,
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
