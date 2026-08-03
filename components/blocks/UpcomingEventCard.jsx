import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * UpcomingEventCard — Left-border accent card for events (Performance Review, Holiday, Training).
 *
 * From stitch code:
 *   div.bg-surface-container-lowest.border-l-4.border-l-primary
 *   border.border-outline-variant.p-5.rounded-xl.shadow-sm.space-y-3
 *   Top row: uppercase label (11px, primary color) + date (body-sm, on-surface-variant)
 *   Title: font-semibold, body-md, on-surface
 *   Detail row: icon + text (on-surface-variant)
 *   Optional button: w-full, py-2.5, text-primary, font-semibold, border border-primary/20, rounded-lg
 *
 * Props:
 *   accentColor   — 'primary' | 'secondary' | 'tertiary' — determines left border color
 *   label         — string, uppercase category label
 *   labelColor    — override label color (hex)
 *   date          — string, date/time shown top-right
 *   title         — string, event title
 *   detailIcon    — ReactNode, detail row icon
 *   detailText    — string, detail row text
 *   buttonLabel   — optional string, if provided shows a button
 *   onButtonPress — callback for button
 *   className     — extra classes
 */
export function UpcomingEventCard({
  accentColor = 'primary',
  label,
  labelColor,
  date,
  title,
  detailIcon,
  detailText,
  buttonLabel,
  onButtonPress,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  const accentColorMap = {
    primary: colors.primary,
    secondary: colors.secondary,
    tertiary: colors.tertiary,
  };

  const resolvedAccentColor = accentColorMap[accentColor] || colors.primary;
  const resolvedLabelColor = labelColor || resolvedAccentColor;

  return (
    <View
      className={cn(
        'bg-surface-container-lowest border border-outline-variant p-5 rounded-xl',
        className
      )}
      style={{
        borderLeftWidth: 4,
        borderLeftColor: resolvedAccentColor,
      }}
    >
      {/* Top: Label + Date */}
      <View className="flex-row justify-between items-start mb-3">
        <Text
          className="font-bold uppercase"
          style={{
            fontSize: 11,
            letterSpacing: 0.08,
            color: resolvedLabelColor,
          }}
        >
          {label}
        </Text>
        {date && (
          <Text
            style={{
              fontSize: 12,
              lineHeight: 16,
              color: colors.onSurfaceVariant,
            }}
          >
            {date}
          </Text>
        )}
      </View>

      {/* Title */}
      <Text
        className="font-semibold mb-3"
        style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
      >
        {title}
      </Text>

      {/* Detail row */}
      {(detailIcon || detailText) && (
        <View className="flex-row items-center gap-2 mb-1">
          {detailIcon}
          {detailText && (
            <Text
              style={{
                fontSize: 12,
                lineHeight: 16,
                color: colors.onSurfaceVariant,
              }}
            >
              {detailText}
            </Text>
          )}
        </View>
      )}

      {/* Optional button */}
      {buttonLabel && (
        <Pressable
          onPress={onButtonPress}
          className="w-full py-2.5 rounded-lg mt-2 active:opacity-80"
          style={{
            borderWidth: 1,
            borderColor: resolvedAccentColor,
            borderStyle: 'solid',
          }}
        >
          <Text
            className="font-semibold text-center"
            style={{ fontSize: 16, color: resolvedAccentColor }}
          >
            {buttonLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
