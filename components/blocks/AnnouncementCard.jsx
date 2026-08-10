import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Card } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';

/**
 * AnnouncementCard — CTA-style announcement card with primary-container background.
 * Built on HeroUI Card so it shares the same surface system as the rest of the app.
 *
 * Props:
 *   icon          — ReactNode
 *   title         — string
 *   body          — string
 *   linkLabel     — string, link/button label (e.g., "Read Details")
 *   onLinkPress   — callback
 */
export function AnnouncementCard({
  icon,
  title,
  body,
  linkLabel = 'Read Details',
  onLinkPress,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <Card
      style={{
        backgroundColor: colors.primaryContainer,
        borderColor: 'transparent',
        borderWidth: 0,
        borderRadius: 12,
        padding: 24,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        {icon}
        <Text style={{ fontSize: 24, lineHeight: 32, color: colors.onPrimaryContainer, fontWeight: '600' }}>
          {title}
        </Text>
      </View>

      <Text
        style={{
          fontSize: 16,
          lineHeight: 24,
          color: colors.onPrimaryContainer,
          opacity: 0.9,
          marginBottom: 16,
        }}
      >
        {body}
      </Text>

      <Pressable onPress={onLinkPress} hitSlop={8}>
        {({ pressed }) => (
          <Text
            style={{
              fontSize: 16,
              color: colors.onPrimaryContainer,
              fontWeight: '700',
              textDecorationLine: 'underline',
              textDecorationThickness: 2,
              opacity: pressed ? 0.7 : 1,
            }}
          >
            {linkLabel}
          </Text>
        )}
      </Pressable>
    </Card>
  );
}
