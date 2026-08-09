import React from 'react';
import { View, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';

/**
 * GlanceWidget — Small scrollable stat widget for "At a Glance".
 * Built on HeroUI Card so it inherits the same elevation/border as every
 * other card surface in the app.
 *
 * Props:
 *   icon          — ReactNode (small icon, ~16px)
 *   label         — string, uppercase label
 *   value         — string, main value
 *   unit          — optional string, unit after value (e.g., "Days")
 *   iconColor     — optional hex color for label (defaults to primary)
 *   bottomContent — optional ReactNode (progress bar, subtitle, etc.)
 */
export function GlanceWidget({ icon, label, value, unit, iconColor, bottomContent }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const labelColor = iconColor || colors.primary;

  return (
    <Card
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.surfaceBorder,
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        minWidth: 180,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 }}>
        {icon}
        <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 0.08, color: labelColor, textTransform: 'uppercase' }}>
          {label}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <Text style={{ fontSize: 32, lineHeight: 40, color: colors.textPrimary, fontWeight: '700' }}>
          {value}
        </Text>
        {unit && (
          <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
            {' '}{unit}
          </Text>
        )}
      </View>

      {bottomContent && <View style={{ marginTop: 'auto' }}>{bottomContent}</View>}
    </Card>
  );
}
