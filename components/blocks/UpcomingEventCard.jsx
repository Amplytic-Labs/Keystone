import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';

/**
 * UpcomingEventCard — Left-border accent card built on HeroUI Card.
 *
 * Props:
 *   accentColor   — 'primary' | 'secondary' | 'tertiary'
 *   label         — uppercase category label
 *   labelColor    — override label color (hex)
 *   date          — date/time shown top-right
 *   title         — event title
 *   detailIcon    — ReactNode, detail row icon
 *   detailText    — string, detail row text
 *   buttonLabel   — optional string, if provided shows a button
 *   onButtonPress — callback for button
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
}) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  const accentColorMap = {
    primary: colors.primary,
    secondary: colors.secondary,
    tertiary: colors.tertiary,
  };

  const resolvedAccentColor = accentColorMap[accentColor] || colors.primary;
  const resolvedLabelColor = labelColor || resolvedAccentColor;

  return (
    <Card
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.surfaceBorder,
        borderWidth: 1,
        borderLeftWidth: 4,
        borderLeftColor: resolvedAccentColor,
        borderRadius: 12,
        padding: 20,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <Text
          style={{
            fontSize: 11,
            lineHeight: 16,
            fontWeight: '700',
            letterSpacing: 0.08,
            color: resolvedLabelColor,
            textTransform: 'uppercase',
          }}
        >
          {label}
        </Text>
        {date && (
          <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>{date}</Text>
        )}
      </View>

      <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600', marginBottom: 12 }}>
        {title}
      </Text>

      {(detailIcon || detailText) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          {detailIcon}
          {detailText && (
            <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
              {detailText}
            </Text>
          )}
        </View>
      )}

      {buttonLabel && (
        <Pressable
          onPress={onButtonPress}
          style={({ pressed }) => ({
            width: '100%',
            paddingVertical: 10,
            borderRadius: 8,
            marginTop: 8,
            borderWidth: 1,
            borderColor: resolvedAccentColor,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Text style={{ fontSize: 16, color: resolvedAccentColor, fontWeight: '600', textAlign: 'center' }}>
            {buttonLabel}
          </Text>
        </Pressable>
      )}
    </Card>
  );
}
