import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';

/**
 * ProfileHeader — Profile top section with avatar, name, role, status.
 *
 * From stitch code:
 *   px-margin-mobile pt-gap-lg pb-gap-md flex-col items-center border-b border-outline-variant
 *   bg-surface-container-lowest
 *   Avatar: w-24 h-24 rounded-full, border-2, with edit button (bottom-right, 32px circle)
 *   Name: headline-lg-mobile (28px bold)
 *   Role: body-md, text-secondary
 *   Status pill: bg-surface-container-low, border, green dot + "Active" text
 *
 * Props:
 *   name         — string
 *   role         — string
 *   status       — string (e.g., "Active")
 *   avatarInitial — string, single char for avatar fallback
 *   onEditAvatar — callback
 *   statusColor  — hex, dot color for status (default: primary)
 */
export function ProfileHeader({
  name,
  role,
  status = 'Active',
  avatarInitial = 'A',
  onEditAvatar,
  statusColor,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const dotColor = statusColor || colors.primary;

  return (
    <View
      className="px-4 pt-6 pb-4 flex-col items-center border-b border-outline-variant bg-surface-container-lowest"
    >
      {/* Avatar with edit button */}
      <View className="relative mb-2">
        <View
          className="w-24 h-24 rounded-full items-center justify-center"
          style={{
            borderWidth: 2,
            borderColor: colors.outlineVariant,
          }}
        >
          <Text
            className="font-bold"
            style={{ fontSize: 32, color: colors.primary }}
          >
            {avatarInitial}
          </Text>
        </View>
        {/* Edit button */}
        <Pressable
          onPress={onEditAvatar}
          className="absolute bottom-0 right-0 w-8 h-8 rounded-full items-center justify-center"
          style={{
            backgroundColor: colors.primaryContainer,
            borderWidth: 2,
            borderColor: colors.surfaceContainerLowest,
          }}
          hitSlop={8}
        >
          <Icon icon="material-community:pencil-outline" size={18} color={colors.onPrimary} />
        </Pressable>
      </View>

      {/* Name */}
      <Text
        className="font-bold mb-1"
        style={{ fontSize: 28, lineHeight: 36, color: colors.onSurface }}
      >
        {name}
      </Text>

      {/* Role */}
      <Text
        className="mb-4"
        style={{ fontSize: 16, lineHeight: 24, color: colors.secondary }}
      >
        {role}
      </Text>

      {/* Status pill */}
      <View
        className="flex-row items-center gap-1 px-3 py-1 rounded-full"
        style={{
          backgroundColor: colors.surfaceContainerLow,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
        }}
      >
        <View
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
        <Text
          className="font-bold uppercase"
          style={{
            fontSize: 11,
            letterSpacing: 0.12,
            color: colors.onSurfaceVariant,
          }}
        >
          {status}
        </Text>
      </View>
    </View>
  );
}
