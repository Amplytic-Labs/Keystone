import React from 'react';
import { View } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * StatCard — Quick stat widget (e.g., Leave Balance, Next Pay Day, Attendance).
 *
 * From stitch code:
 *   div.bg-surface-container-lowest.border.border-outline-variant.p-5.rounded-xl.shadow-sm
 *   h-32, flex-col justify-between
 *   Top row: uppercase label (11px, tracking-wider, bold, on-surface-variant) + icon
 *   Bottom row: large value (headline-lg) + optional subtitle
 *
 * Props:
 *   label       — string, uppercase small label (e.g., "LEAVE BALANCE")
 *   value       — string, main value (e.g., "15.5")
 *   subtitle    — optional string, secondary info (e.g., "Days")
 *   icon        — ReactNode, the icon element
 *   children    — optional ReactNode, custom bottom content (e.g., progress bar)
 *   className   — extra classes
 */
export function StatCard({
  label,
  value,
  subtitle,
  icon,
  children,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className={cn(
        'bg-surface-container-lowest border border-outline-variant p-5 rounded-xl flex-col justify-between',
        className
      )}
      style={{ minHeight: 128 }}
    >
      {/* Top: Label + Icon */}
      <View className="flex-row justify-between items-start">
        <Text
          className="font-bold uppercase"
          style={{
            fontSize: 11,
            letterSpacing: 0.08,
            color: colors.onSurfaceVariant,
          }}
        >
          {label}
        </Text>
        {icon}
      </View>

      {/* Bottom: Value + Subtitle or custom children */}
      {children ? (
        children
      ) : (
        <View className="flex-row items-baseline gap-1">
          <Text
            className="font-bold text-on-surface"
            style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface }}
          >
            {value}
          </Text>
          {subtitle && (
            <Text
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurfaceVariant }}
            >
              {subtitle}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
