import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';

/**
 * InfoCard — Card with title, edit link, and key-value rows.
 *
 * Built on top of HeroUI's <Card> primitive so it inherits the same
 * elevation, border, and theme behaviour as every other card surface
 * in the app.
 *
 * Props:
 *   title       — string
 *   editLabel   — optional string (e.g., "Edit")
 *   onEdit      — callback
 *   rows        — array of { label, value }
 *   style       — extra style overrides
 */
export function InfoCard({ title, editLabel, onEdit, rows = [], style }) {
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
          padding: 16,
        },
        style,
      ]}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <Text style={{ fontSize: 18, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
          {title}
        </Text>
        {editLabel && (
          <Pressable onPress={onEdit} hitSlop={8}>
            {({ pressed }) => (
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  letterSpacing: 0.05,
                  color: colors.primary,
                  opacity: pressed ? 0.7 : 1,
                }}
              >
                {editLabel}
              </Text>
            )}
          </Pressable>
        )}
      </View>

      {/* Rows */}
      <View style={{ gap: 12 }}>
        {rows.map((row, index) => (
          <View key={index} style={{ flexDirection: 'column' }}>
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.outline,
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              {row.label}
            </Text>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary }}>
              {row.value}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
