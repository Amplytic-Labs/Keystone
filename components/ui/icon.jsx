/**
 * Icon Component
 *
 * A wrapper component for displaying icons from various libraries.
 * Supports:
 * - Material Design (via @react-native-vector-icons)
 * - Any other icon library
 *
 * Props:
 *   icon   - string, icon identifier in format "library:name"
 *   size   - number, icon size
 *   color  - string, icon color (default: 'currentColor')
 *   className - string, additional Tailwind classes
 */

import React from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FontAwesome5 } from '@react-native-vector-icons/fontawesome5';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import { Feather } from '@react-native-vector-icons/feather';
import { Foundation } from '@react-native-vector-icons/foundation';
import { Entypo } from '@react-native-vector-icons/entypo';
import { EvilIcons } from '@react-native-vector-icons/evil-icons';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { Octicons } from '@react-native-vector-icons/octicons';
import { SimpleLineIcons } from '@react-native-vector-icons/simple-line-icons';
import { Fontisto } from '@react-native-vector-icons/fontisto';
import { AntDesign } from '@react-native-vector-icons/ant-design';

export function Icon({ icon, size = 20, color = 'currentColor', className = '' }) {
  // Parse icon identifier in format "library:name"
  const [library, iconName] = icon.split(':');

  // Get the icon component based on library
  const IconComponent = getIconComponent(library);

  if (!IconComponent) {
    console.warn(`Icon library "${library}" not supported`);
    return null;
  }

  return (
    <IconComponent
      name={iconName}
      size={size}
      color={color}
      className={className}
    />
  );
}

/**
 * Get the appropriate icon component based on library name
 */
function getIconComponent(library) {
  const iconLibraries = {
    'material-community': MaterialDesignIcons,
    'material-icons': MaterialIcons,
    'ionicons': Ionicons,
    'fontawesome5': FontAwesome5,
    'fontawesome6': FontAwesome6,
    'feather': Feather,
    'foundation': Foundation,
    'entypo': Entypo,
    'evil-icons': EvilIcons,
    'octicons': Octicons,
    'simple-line-icons': SimpleLineIcons,
    'fontisto': Fontisto,
    'ant-design': AntDesign,
  };

  return iconLibraries[library] || null;
}