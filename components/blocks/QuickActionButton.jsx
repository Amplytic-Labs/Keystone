import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';

/**
 * QuickActionButton — Icon + label action button in a HeroUI Card style.
 *
 * Props:
 *   icon     — ReactNode, the icon element
 *   label    — string, button text
 *   onPress  — callback
 *   style    — extra style overrides
 */
export function QuickActionButton({ icon, label, onPress, style }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <Card
          style={[
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
              borderWidth: 1,
              borderRadius: 12,
              padding: 24,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.8 : 1,
            },
            style,
          ]}
        >
          <View style={{ marginBottom: 8 }}>{icon}</View>
          <Text
            numberOfLines={2}
            style={{
              fontSize: 14,
              lineHeight: 20,
              color: colors.textPrimary,
              textAlign: 'center',
              fontWeight: '600',
            }}
          >
            {label}
          </Text>
        </Card>
      )}
    </Pressable>
  );
}
