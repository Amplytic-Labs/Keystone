import React from 'react';
import { View, Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { Icon } from '@/components/ui/icon';
import { useSidebar, SidebarOverlay, Sidebar } from '@/components/blocks/Sidebar';

/**
 * ScreenHeader — the ONE header used by every HRMS screen.
 *
 * Two variants, both fully wired internally so callers don't need to
 * pass callbacks or import SafeAreaView/Sidebar/router themselves:
 *
 *   variant="root"   → hamburger icon → opens sidebar
 *                      notification bell → onNotificationPress
 *                      optional title (defaults to "Loomis HRMS")
 *
 *   variant="stack"  → back arrow → router.back()
 *                      title is REQUIRED
 *                      notification bell → onNotificationPress
 *
 * Common props:
 *   title                  — string
 *   showNotificationDot    — boolean (red dot on bell)
 *   onNotificationPress    — callback (defaults to no-op)
 *   rightSlot              — optional ReactNode replacing the bell
 *   hideBackOnRoot         — when true on "stack", falls back to a menu
 *                            icon (used for stack screens that don't have
 *                            a parent route, e.g. modal-style roots)
 *
 * For "root" variant, the sidebar + overlay are rendered automatically
 * by this component — screens no longer need to wire those up themselves.
 */
export function ScreenHeader({
  variant = 'root',
  title,
  showNotificationDot = false,
  onNotificationPress,
  rightSlot,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const router = useRouter();
  const { isSidebarOpen, toggleSidebar, sidebarPosition } = useSidebar();

  const isRoot = variant === 'root';
  const displayTitle = title ?? (isRoot ? 'Loomis HRMS' : '');

  const handleLeftPress = () => {
    if (isRoot) {
      toggleSidebar();
    } else {
      if (router.canGoBack()) {
        router.back();
      }
    }
  };

  const leftIconName = isRoot
    ? 'material-community:menu'
    : 'material-community:arrow-left';

  const leftIconColor = isRoot ? colors.primary : colors.onSurfaceVariant;
  const titleColor = isRoot ? colors.primary : colors.textPrimary;

  const content = (
    <SafeAreaView edges={['top']} style={{ backgroundColor: colors.surface }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 56,
          paddingHorizontal: 16,
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.surfaceBorder,
        }}
      >
        {/* Left: menu / back + title */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
          <Pressable
            onPress={handleLeftPress}
            hitSlop={12}
            style={({ pressed }) => ({
              padding: 8,
              borderRadius: 999,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Icon icon={leftIconName} size={24} color={leftIconColor} />
          </Pressable>
          <Text
            numberOfLines={1}
            style={{
              fontSize: isRoot ? 20 : 18,
              fontWeight: isRoot ? '700' : '600',
              color: titleColor,
              letterSpacing: isRoot ? 0 : -0.01,
            }}
          >
            {displayTitle}
          </Text>
        </View>

        {/* Right: notification bell OR custom slot */}
        {rightSlot ? (
          rightSlot
        ) : (
          <Pressable
            onPress={onNotificationPress}
            hitSlop={12}
            style={({ pressed }) => ({
              padding: 8,
              borderRadius: 999,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Icon icon="material-community:bell-outline" size={22} color={colors.onSurfaceVariant} />
            {showNotificationDot && (
              <View
                style={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors.statusDanger,
                  borderWidth: 1.5,
                  borderColor: colors.surface,
                }}
              />
            )}
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );

  // Root screens render the sidebar + overlay alongside the header.
  // Stack screens don't get a sidebar.
  if (isRoot) {
    return (
      <>
        {content}
        <SidebarOverlay visible={isSidebarOpen} onPress={toggleSidebar} />
        <Sidebar
          isDark={isDark}
          colors={colors}
          sidebarPosition={sidebarPosition}
          toggleSidebar={toggleSidebar}
        />
      </>
    );
  }

  return content;
}

/**
 * useSidebarState — exported so root screens that need to control the
 * sidebar externally (e.g. open from a button elsewhere) can grab the
 * same state object the header uses. Most screens won't need this.
 */
export { useSidebar };
