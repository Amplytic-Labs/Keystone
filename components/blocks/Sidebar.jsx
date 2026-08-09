import React, { useRef, useState } from 'react';
import { View, Pressable, TouchableOpacity, Animated, Easing, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';
import ThemeToggle from '@/components/ThemeToggle';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SIDEBAR_WIDTH = SCREEN_WIDTH * 0.8;

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', icon: 'material-community:view-dashboard-outline', route: '/(tabs)/index' },
  { label: 'My Leave', icon: 'material-community:calendar-month', route: '/(tabs)/leave' },
  { label: 'Recruit', icon: 'material-community:account-group-outline', route: '/(tabs)/recruit' },
  { label: 'Apply Leave', icon: 'material-community:calendar-clock', route: '/leave-apply' },
  { label: 'Appraisal', icon: 'material-community:clipboard-check-outline', route: '/appraisal' },
  { label: 'My Assets', icon: 'material-community:monitor', route: '/assets' },
  { label: 'Payroll', icon: 'material-community:wallet-outline', route: '/payroll' },
  { label: 'Org Chart', icon: 'material-community:sitemap-outline', route: '/(tabs)/org-chart' },
  { label: 'Profile', icon: 'material-community:account-circle-outline', route: '/(tabs)/profile' },
];

/**
 * useSidebar — Hook that provides sidebar state and toggle function.
 * Returns { isSidebarOpen, toggleSidebar, sidebarPosition }.
 */
export function useSidebar() {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const sidebarPosition = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;

  const toggleSidebar = () => {
    Animated.timing(sidebarPosition, {
      toValue: isSidebarOpen ? -SIDEBAR_WIDTH : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    setSidebarOpen(!isSidebarOpen);
  };

  return { isSidebarOpen, toggleSidebar, sidebarPosition };
}

/**
 * SidebarOverlay — Semi-transparent backdrop behind the sidebar.
 */
export function SidebarOverlay({ visible, onPress }) {
  if (!visible) return null;
  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 10,
      }}
    />
  );
}

/**
 * Sidebar — Animated sidebar that slides in from the left edge.
 */
export function Sidebar({ isDark, colors, sidebarPosition, toggleSidebar }) {
  const router = useRouter();

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: SIDEBAR_WIDTH,
        height: '100%',
        backgroundColor: isDark ? colors.surfaceContainerHigh : colors.surfaceContainerLowest,
        zIndex: 20,
        transform: [{ translateX: sidebarPosition }],
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
        elevation: 15,
        borderTopRightRadius: 20,
        borderBottomRightRadius: 20,
      }}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 20, flex: 1 }}>
          {/* Header with close button */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 30,
            }}
          >
            <TouchableOpacity
              onPress={toggleSidebar}
              style={{
                padding: 8,
                borderRadius: 20,
                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
              }}
            >
              <Icon icon="material-community:close" size={24} color={colors.onSurface} />
            </TouchableOpacity>
            <Text style={{ fontSize: 22, fontWeight: 'bold', color: colors.onSurface }}>Menu</Text>
          </View>

          {/* User profile section */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 30,
              paddingBottom: 20,
              borderBottomWidth: 1,
              borderBottomColor: colors.outlineVariant,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: colors.primaryContainer,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.onPrimaryContainer }}>A</Text>
            </View>
            <View style={{ marginLeft: 15 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.onSurface }}>
                Alex Chen
              </Text>
              <Text style={{ color: colors.onSurfaceVariant }}>
                Senior Developer
              </Text>
            </View>
          </View>

          {/* Sidebar Navigation */}
          <View style={{ gap: 8 }}>
            {SIDEBAR_ITEMS.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => {
                  toggleSidebar();
                  setTimeout(() => router.push(item.route), 300);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 12,
                  borderRadius: 12,
                }}
              >
                <Icon icon={item.icon} size={22} color={colors.onSurfaceVariant} />
                <Text style={{ fontSize: 16, marginLeft: 12, color: colors.onSurface }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Theme toggle — pinned at the bottom of the sidebar.
              Uses the HeroUI Switch-based ThemeToggle so the sun/moon glyphs
              + colored track match the rest of the HeroUI Native aesthetic. */}
          <View style={{ marginTop: 'auto', paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Icon
                  icon={isDark ? 'material-community:moon-waning-crescent' : 'material-community:white-balance-sunny'}
                  size={20}
                  color={colors.onSurfaceVariant}
                />
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.onSurface }}>
                  {isDark ? 'Dark mode' : 'Light mode'}
                </Text>
              </View>
              <ThemeToggle size="md" />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}
