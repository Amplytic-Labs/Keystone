import React, { useEffect } from 'react';
import { Text, View, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';
import { SidebarProvider } from '@/components/blocks/Sidebar';

/**
 * Tab layout — 4 visible tab bar screens + hidden flat screens.
 *
 * Nested screens (appraisal, assets, payroll, leave/apply, etc.)
 * have been moved to app/ root as Stack screens — they do NOT show
 * the tab bar. Flat non-tab screens (dashboard, org-chart) stay here
 * with href:null so they're navigable but hidden from the tab bar.
 *
 * Sidebar: rendered at THIS level (wrapping <Tabs>) via SidebarProvider.
 * This ensures the Sidebar sits ABOVE the tab bar in the stacking order —
 * previously the Sidebar was nested inside each tab screen's ScreenHeader,
 * which trapped it below the tab bar's stacking context.
 *
 * Theme restoration: when the user navigates from auth (which forces dark)
 * to tabs, we restore the saved theme so the tab screens respect the user's
 * preference instead of staying dark.
 */

const TAB_ITEMS = [
  { name: 'index', title: 'Dashboard', icon: 'material-community:view-dashboard-outline' },
  { name: 'leave', title: 'Leave', icon: 'material-community:calendar-month' },
  { name: 'recruit', title: 'Recruit', icon: 'material-community:account-plus-outline' },
  { name: 'profile', title: 'Profile', icon: 'material-community:account-circle-outline' },
];

/**
 * Custom floating tab bar with blur background.
 * Receives { state, descriptors, navigation } from React Navigation.
 *
 * z-index: 1 — explicitly low so the Sidebar (z-index: 100) and
 * SidebarOverlay (z-index: 90) always render above it.
 */
function FloatingTabBar({ state, navigation }) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        position: 'absolute',
        bottom: insets.bottom + 8,
        left: '2%',
        right: '2%',
        width: '96%',
        alignSelf: 'center',
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: colors.surfaceContainerHighest,
        zIndex: 1,
        elevation: 1,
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
      {/* Opacity background - theme compatible */}
      <View
        style={{
          paddingVertical: 8,
          paddingHorizontal: 8,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
          opacity: 0.85,
        }}
      >
        {TAB_ITEMS.map((tab) => {
          const isFocused = state.routes[state.index]?.name === tab.name;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: state.routes.find((r) => r.name === tab.name)?.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(tab.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: state.routes.find((r) => r.name === tab.name)?.key,
            });
          };

          return (
            <Pressable
              key={tab.name}
              onPress={onPress}
              onLongPress={onLongPress}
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
              // NO android_ripple — removes the rounded click animation
              // that conflicted with the rectangular focused state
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
                {tab.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * ThemeRestorer — tiny component that restores the saved theme when the
 * tab layout mounts. The auth flow forces dark theme (via setRuntimeTheme);
 * when the user navigates to tabs, we restore their saved preference.
 */
function ThemeRestorer() {
  const { restoreSavedTheme } = useTheme();
  useEffect(() => {
    restoreSavedTheme();
  }, []);
  return null;
}

export default function TabLayout() {
  return (
    <SidebarProvider>
      <ThemeRestorer />
      <Tabs
        screenOptions={{
          headerShown: false,
        }}
        tabBar={(props) => <FloatingTabBar {...props} />}
      >
        {/* 4 visible tab bar screens */}
        <Tabs.Screen
          name="index"
          options={{ title: 'Dashboard' }}
        />
        <Tabs.Screen
          name="leave"
          options={{ title: 'Leave' }}
        />
        <Tabs.Screen
          name="recruit"
          options={{ title: 'Recruit' }}
        />
        <Tabs.Screen
          name="profile"
          options={{ title: 'Profile' }}
        />

        {/* Hidden flat screens — navigable via router.push() but not in tab bar */}
        <Tabs.Screen name="org-chart" options={{ href: null }} />
      </Tabs>
    </SidebarProvider>
  );
}
