import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * InfoCard — Card with title, edit link, and key-value rows.
 *
 * From stitch code:
 *   bg-surface-container-lowest border border-outline-variant rounded-lg p-gap-md shadow-sm
 *   Header: title (headline-sm) + edit link (text-primary, label-md)
 *   Rows: label (label-caps, text-secondary, uppercase) + value (body-md, text-on-surface)
 *
 * Props:
 *   title       — string
 *   editLabel   — optional string (e.g., "Edit")
 *   onEdit      — callback
 *   rows        — array of { label, value }
 *   className   — extra classes
 */
export function InfoCard({
  title,
  editLabel,
  onEdit,
  rows = [],
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className={cn(
        'bg-surface-container-lowest border border-outline-variant rounded-lg p-4',
        className
      )}
    >
      {/* Header */}
      <View className="flex-row justify-between items-center mb-2">
        <Text
          className="font-semibold"
          style={{ fontSize: 18, lineHeight: 24, color: colors.onSurface }}
        >
          {title}
        </Text>
        {editLabel && (
          <Pressable onPress={onEdit} className="active:opacity-70">
            <Text
              className="font-medium"
              style={{ fontSize: 14, letterSpacing: 0.05, color: colors.primary }}
            >
              {editLabel}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Rows */}
      <View className="gap-3">
        {rows.map((row, index) => (
          <View key={index} className="flex-col">
            <Text
              className="font-bold uppercase mb-1"
              style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
            >
              {row.label}
            </Text>
            <Text
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              {row.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
