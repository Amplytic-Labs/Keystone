import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '@/components/ui/text';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';

/**
 * Custom floating tab layout using expo-router Tabs navigator.
 *
 * ROOT CAUSE:
 *   The previous code imported { Tabs } from 'expo-router/ui' which is a
 *   headless UI primitive, NOT a React Navigation navigator. The internal
 *   parseTriggersFromChildren() only recurses into Fragments and TabList
 *   components — it does NOT recurse into View or other RN components.
 *   Because TabList was nested inside a View (the floating bar container),
 *   zero triggers were discovered, producing:
 *     "Couldn't find any screens for the navigator."
 *
 * FIX:
 *   Use the Tabs NAVIGATOR from 'expo-router' (not the UI primitive from
 *   'expo-router/ui'). This navigator auto-discovers all route files in
 *   the (tabs) directory. We provide a custom tabBar prop that renders
 *   our floating bottom bar with only the 4 main tab items.
 *
 *   Non-tab-bar routes (dashboard, org-chart, appraisal, assets, payroll,
 *   employee) are hidden with href:null — they remain accessible via
 *   router.push() but don't appear in the tab bar.
 */

const TAB_ITEMS = [
  { name: 'index', title: 'Dashboard', icon: 'material-community:view-dashboard-outline' },
  { name: 'leave', title: 'Leave', icon: 'material-community:calendar-month' },
  { name: 'recruit', title: 'Recruit', icon: 'material-community:account-plus-outline' },
  { name: 'profile', title: 'Profile', icon: 'material-community:account-circle-outline' },
];

/**
 * Custom floating tab bar component passed to <Tabs tabBar={...} />
 * Receives { state, descriptors, navigation, insets } from React Navigation.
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
        left: '1%',
        right: '1%',
        width: '98%',
        alignSelf: 'center',
        borderRadius: 20,
        backgroundColor: isDark
          ? colors.surfaceContainerHigh
          : colors.surfaceContainerLowest,
        paddingVertical: 8,
        paddingHorizontal: 8,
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
      {TAB_ITEMS.map((tab, index) => {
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
              {tab.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      {/* Main tab bar screens */}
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

      {/* Hidden screens — accessible via router.push() but not in tab bar */}
      <Tabs.Screen name="dashboard" options={{ href: null }} />
      <Tabs.Screen name="org-chart" options={{ href: null }} />
      <Tabs.Screen name="appraisal" options={{ href: null }} />
      <Tabs.Screen name="assets" options={{ href: null }} />
      <Tabs.Screen name="payroll" options={{ href: null }} />
      <Tabs.Screen name="employee/profile2" options={{ href: null }} />
    </Tabs>
  );
}
