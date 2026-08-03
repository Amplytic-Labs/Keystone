import React from 'react';
import { View } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * GlanceWidget — Small scrollable stat widget for "At a Glance" horizontal cards.
 *
 * From stitch code:
 *   min-w-[140px] bg-surface-container-lowest border border-surface-border rounded-xl
 *   p-gap-md shadow-sm flex-col gap-gap-xs
 *   Top: icon (16px, filled) + uppercase label-caps
 *   Middle: headline-lg value (with optional body-sm unit text)
 *   Bottom: optional progress bar or subtitle
 *
 * Props:
 *   icon          — ReactNode (small icon, ~16px)
 *   label         — string, uppercase label
 *   value         — string, main value
 *   unit          — optional string, unit after value (e.g., "Days")
 *   iconColor     — optional hex color for label (defaults to primary)
 *   bottomContent — optional ReactNode (progress bar, subtitle, etc.)
 *   className     — extra classes
 */
export function GlanceWidget({
  icon,
  label,
  value,
  unit,
  iconColor,
  bottomContent,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const labelColor = iconColor || colors.primary;

  return (
    <View
      className={cn(
        'bg-surface-container-lowest border border-outline-variant rounded-xl p-4',
        className
      )}
      style={{ minWidth: 140 }}
    >
      {/* Icon + Label */}
      <View className="flex-row items-center gap-1 mb-1">
        {icon}
        <Text
          className="font-bold uppercase"
          style={{ fontSize: 11, letterSpacing: 0.08, color: labelColor }}
        >
          {label}
        </Text>
      </View>

      {/* Value */}
      <View className="flex-row items-baseline">
        <Text
          className="font-bold"
          style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface }}
        >
          {value}
        </Text>
        {unit && (
          <Text
            className="font-normal"
            style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
          >
            {' '}{unit}
          </Text>
        )}
      </View>

      {/* Bottom content */}
      {bottomContent && (
        <View className="mt-auto">
          {bottomContent}
        </View>
      )}
    </View>
  );
}
