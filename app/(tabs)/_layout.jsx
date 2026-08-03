import React from 'react';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';

/**
 * NativeTabs layout — Platform-native bottom tab bar.
 *
 * 4 tabs matching the stitch design:
 *   Dashboard (index) | Leave | Recruit | Profile
 *
 * Uses SF Symbols on iOS and Material icons on Android
 * via the NativeTabs.Trigger.Icon sf/md props.
 */
export default function TabLayout() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <NativeTabs
      backgroundColor={colors.surfaceContainerLowest}
      iconColor={{
        default: colors.onSurfaceVariant,
        selected: colors.onSecondaryContainer,
      }}
    >
      {/* Dashboard Tab */}
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Dashboard</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="square.grid.2x2.fill"
          md="dashboard"
        />
      </NativeTabs.Trigger>

      {/* Leave Tab */}
      <NativeTabs.Trigger name="leave">
        <NativeTabs.Trigger.Label>Leave</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="calendar"
          md="event"
        />
      </NativeTabs.Trigger>

      {/* Recruit Tab */}
      <NativeTabs.Trigger name="recruit">
        <NativeTabs.Trigger.Label>Recruit</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.badge.plus"
          md="group_add"
        />
      </NativeTabs.Trigger>

      {/* Profile Tab */}
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.fill"
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
