import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { Avatar } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { Icon } from '@/components/ui/icon';

/**
 * ProfileHeader — Profile top section with avatar, name, role, status.
 *
 * Uses HeroUI's <Avatar> primitive (with Avatar.Fallback for the initial)
 * so the avatar inherits the same shape / sizing / animation behaviour
 * as every other avatar in the app.
 *
 * Props:
 *   name          — string
 *   role          — string
 *   status        — string (e.g., "Active")
 *   avatarInitial — string, single char for avatar fallback
 *   onEditAvatar  — callback
 *   statusColor   — hex, dot color for status (default: statusSuccess)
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
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const dotColor = statusColor || colors.statusSuccess;

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 16,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: colors.surfaceBorder,
        backgroundColor: colors.surfaceContainerLowest,
      }}
    >
      {/* Avatar with edit button */}
      <View style={{ position: 'relative', marginBottom: 8 }}>
        <Avatar size="lg" color="default">
          <Avatar.Image source={undefined} />
          <Avatar.Fallback style={{ backgroundColor: colors.primaryContainer }}>
            <Text style={{ fontSize: 32, color: colors.onPrimaryContainer, fontWeight: '700' }}>
              {avatarInitial}
            </Text>
          </Avatar.Fallback>
        </Avatar>
        {/* Edit button */}
        <Pressable
          onPress={onEditAvatar}
          hitSlop={8}
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.primaryContainer,
            borderWidth: 2,
            borderColor: colors.surfaceContainerLowest,
          }}
        >
          <Icon icon="material-community:pencil-outline" size={16} color={colors.onPrimaryContainer} />
        </Pressable>
      </View>

      {/* Name */}
      <Text style={{ fontSize: 28, lineHeight: 36, color: colors.textPrimary, fontWeight: '700', marginBottom: 4 }}>
        {name}
      </Text>

      {/* Role */}
      <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary, marginBottom: 16 }}>
        {role}
      </Text>

      {/* Status pill */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          paddingHorizontal: 12,
          paddingVertical: 4,
          borderRadius: 999,
          backgroundColor: colors.surfaceContainerLow,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
        }}
      >
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dotColor }} />
        <Text
          style={{
            fontSize: 11,
            lineHeight: 16,
            fontWeight: '700',
            letterSpacing: 0.12,
            color: colors.onSurfaceVariant,
            textTransform: 'uppercase',
          }}
        >
          {status}
        </Text>
      </View>
    </View>
  );
}
