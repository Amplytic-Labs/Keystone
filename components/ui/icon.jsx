/**
 * Icon — Unified Iconify-style icon component
 *
 * Uses @expo/vector-icons (Expo-compatible wrapper around
 * react-native-vector-icons) so icons work in Expo Go without
 * requiring a native build step.
 *
 * Usage:
 *   <Icon icon="material-community:home" size={24} color="#333" />
 *   <Icon icon="material:arrow-back" size={20} />
 *   <Icon icon="ion:notifications" size={20} />
 *   <Icon icon="feather:menu" />
 *   <Icon icon="home" />  ← defaults to material-community
 *
 * Supported providers (colon-separated prefix):
 *   material            → MaterialIcons
 *   material-community  → MaterialCommunityIcons  (DEFAULT)
 *   mdi                 → MaterialCommunityIcons  (alias)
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
 *   zocial              → Zocial
 *   fontisto            → Fontisto
 *
 * Props:
 *   icon   — "provider:name" or just "name" (defaults to material-community)
 *   size   — icon size in px (default 24)
 *   color  — icon color string
 *   ...rest — passed to the underlying vector icon component
 */

import React from 'react';

// ─── All vector-icon font providers via @expo/vector-icons ─────────────────
// @expo/vector-icons works in Expo Go without native linking
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import Ionicons from '@expo/vector-icons/Ionicons';
import Feather from '@expo/vector-icons/Feather';
import AntDesign from '@expo/vector-icons/AntDesign';
import Entypo from '@expo/vector-icons/Entypo';
import Foundation from '@expo/vector-icons/Foundation';
import EvilIcons from '@expo/vector-icons/EvilIcons';
import Octicons from '@expo/vector-icons/Octicons';
import SimpleLineIcons from '@expo/vector-icons/SimpleLineIcons';
import Zocial from '@expo/vector-icons/Zocial';
import Fontisto from '@expo/vector-icons/Fontisto';

// ─── Provider registry ──────────────────────────────────────────────────────
const PROVIDERS = {
  'material':            MaterialIcons,
  'material-community':  MaterialCommunityIcons,
  'mdi':                 MaterialCommunityIcons,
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
  'zocial':              Zocial,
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
      <MaterialCommunityIcons
        name="help-circle-outline"
        size={size}
        color={color}
      />
    );
  }

  return <ProviderComp name={name} size={size} color={color} {...rest} />;
}

export { Icon };
