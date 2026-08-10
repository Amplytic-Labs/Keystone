import React from 'react';
import { View, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';

/**
 * StatCard — Quick stat widget (e.g., Leave Balance, Next Pay Day, Attendance).
 * Built on HeroUI Card so it inherits the same border + elevation as every
 * other card surface in the app.
 *
 * Props:
 *   label       — string, uppercase small label (e.g., "LEAVE BALANCE")
 *   value       — string, main value (e.g., "15.5")
 *   subtitle    — optional string, secondary info (e.g., "Days")
 *   icon        — ReactNode, the icon element
 *   children    — optional ReactNode, custom bottom content (e.g., progress bar)
 *   style       — extra style overrides
 */
export function StatCard({ label, value, subtitle, icon, children, style }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <Card
      style={[
        {
          backgroundColor: colors.surfaceContainerLowest,
          borderColor: colors.surfaceBorder,
          borderWidth: 1,
          borderRadius: 12,
          padding: 20,
          minHeight: 128,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Text
          style={{
            fontSize: 11,
            lineHeight: 16,
            fontWeight: '700',
            letterSpacing: 0.08,
            color: colors.textSecondary,
            textTransform: 'uppercase',
          }}
        >
          {label}
        </Text>
        {icon}
      </View>

      {children ? (
        children
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
          <Text style={{ fontSize: 32, lineHeight: 40, color: colors.textPrimary, fontWeight: '700' }}>
            {value}
          </Text>
          {subtitle && (
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
              {subtitle}
            </Text>
          )}
        </View>
      )}
    </Card>
  );
}
