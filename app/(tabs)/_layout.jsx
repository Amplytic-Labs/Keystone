import React from 'react';
import { View, Pressable, Platform } from 'react-native';
import { Text } from '@/components/ui/text';
import { Tabs, TabList, TabTrigger, TabSlot } from 'expo-router/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';

/**
 * Custom floating tab layout using expo-router/ui
 * 
 * Features:
 * - Floating bottom bar with 98% screen width
 * - Rounded corners (rounded-2xl)
 * - Themed background with blur-like effect
 * - Icons via react-native-vector-icons (material-community)
 * - Active/inactive states with color transitions
 */
export default function TabLayout() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const insets = useSafeAreaInsets();

  const tabs = [
    {
      name: 'index',
      href: '/',
      label: 'Dashboard',
      icon: 'material-community:view-dashboard-outline',
    },
    {
      name: 'leave',
      href: '/leave',
      label: 'Leave',
      icon: 'material-community:calendar-month',
    },
    {
      name: 'recruit',
      href: '/recruit',
      label: 'Recruit',
      icon: 'material-community:account-plus-outline',
    },
    {
      name: 'profile',
      href: '/profile',
      label: 'Profile',
      icon: 'material-community:account-circle-outline',
    },
  ];

  return (
    <Tabs>
      <TabSlot />

      {/* Floating Tab Bar Container */}
      <View
        style={{
          position: 'absolute',
          bottom: insets.bottom + 8,
          left: '1%',
          right: '1%',
          width: '98%',
          alignSelf: 'center',
          borderRadius: 20,
          backgroundColor: isDark
            ? colors.surfaceContainerHigh
            : colors.surfaceContainerLowest,
          paddingVertical: 8,
          paddingHorizontal: 4,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
          // Shadow
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.4 : 0.15,
          shadowRadius: 8,
          elevation: 8,
          // Border for subtle definition
          borderWidth: 1,
          borderColor: isDark
            ? colors.surfaceContainerHighest
            : colors.outlineVariant,
        }}
      >
        {/* Hidden TabList for route config */}
        <TabList style={{ display: 'none' }}>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href}>
              <Text>{tab.label}</Text>
            </TabTrigger>
          ))}
        </TabList>

        {/* Visible custom tab triggers */}
        {tabs.map((tab) => {
          return (
            <TabTrigger
              key={tab.name}
              name={tab.name}
              asChild
            >
              {({ isFocused }) => (
                <Pressable
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 6,
                    borderRadius: 14,
                    backgroundColor: isFocused
                      ? colors.primaryContainer
                      : 'transparent',
                  }}
                  android_ripple={{ color: colors.primaryContainer, radius: 28, borderless: true }}
                >
                  <Icon
                    icon={tab.icon}
                    size={22}
                    color={isFocused ? colors.onPrimaryContainer : colors.onSurfaceVariant}

                  />
                  <Text
                    style={{
                      fontSize: 11,
                      lineHeight: 14,
                      marginTop: 2,
                      color: isFocused ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                      fontWeight: isFocused ? '700' : '400',
                    }}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              )}
            </TabTrigger>
          );
        })}
      </View>
    </Tabs>
  );
}
