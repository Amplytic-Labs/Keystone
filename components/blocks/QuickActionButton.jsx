import React from 'react';
import { View, Pressable, Text as RNText } from 'react-native';
import { cn } from '@/lib/utils';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';

/**
 * QuickActionButton — Icon + label action button in a card style.
 *
 * Uses RNText directly (not the custom Text component) to avoid
 * NativeWind className conflicts that can hide the label text.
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
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.outlineVariant,
        borderWidth: 1,
      }}
    >
      <View style={{ marginBottom: 8 }}>
        {icon}
      </View>
      <RNText
        numberOfLines={2}
        style={{
          fontSize: 14,
          lineHeight: 20,
          color: colors.onSurface,
          textAlign: 'center',
          fontWeight: '600',
        }}
      >
        {label}
      </RNText>
    </Pressable>
  );
}
