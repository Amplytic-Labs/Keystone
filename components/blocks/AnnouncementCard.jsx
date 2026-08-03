import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * AnnouncementCard — CTA-style announcement card with primary-container background.
 *
 * From stitch code:
 *   div.bg-primary-container.p-6.rounded-xl.text-on-primary-container.space-y-4
 *   Icon + headline-md title
 *   Body text with opacity-90
 *   Underline "Read Details" link
 *
 * Props:
 *   icon          — ReactNode, the icon (e.g., campaign icon)
 *   title         — string, announcement title
 *   body          — string, announcement body
 *   linkLabel     — string, link/button label (e.g., "Read Details")
 *   onLinkPress   — callback
 *   className     — extra classes
 */
export function AnnouncementCard({
  icon,
  title,
  body,
  linkLabel = 'Read Details',
  onLinkPress,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className={cn('p-6 rounded-xl', className)}
      style={{ backgroundColor: colors.primaryContainer }}
    >
      {/* Icon + Title */}
      <View className="flex-row items-center gap-3 mb-4">
        {icon}
        <Text
          className="font-semibold"
          style={{ fontSize: 24, lineHeight: 32, color: colors.onPrimaryContainer }}
        >
          {title}
        </Text>
      </View>

      {/* Body */}
      <Text
        className="mb-4"
        style={{
          fontSize: 16,
          lineHeight: 24,
          color: colors.onPrimaryContainer,
          opacity: 0.9,
        }}
      >
        {body}
      </Text>

      {/* Link */}
      <Pressable onPress={onLinkPress} className="active:opacity-70">
        <Text
          className="font-bold underline"
          style={{
            fontSize: 16,
            color: colors.onPrimaryContainer,
            textDecorationLine: 'underline',
            textDecorationThickness: 2,
          }}
        >
          {linkLabel}
        </Text>
      </Pressable>
    </View>
  );
}
