import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * QuickActionButton — Icon + label action button in a card style.
 *
 * From stitch code:
 *   button.flex.flex-col.items-center.justify-center.p-6
 *   bg-surface-container-lowest.border.border-outline-variant.rounded-xl
 *   Icon on top (primary color), label below (font-semibold, body-md, on-surface)
 *
 * Props:
 *   icon        — ReactNode, the icon element
 *   label       — string, button text
 *   onPress     — callback
 *   className   — extra classes
 */
export function QuickActionButton({
  icon,
  label,
  onPress,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'flex-col items-center justify-center p-6 bg-surface-container-lowest border border-outline-variant rounded-xl active:opacity-80',
        className
      )}
    >
      <View className="mb-2">
        {icon}
      </View>
      <Text
        className="font-semibold"
        style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
