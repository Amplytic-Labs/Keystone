import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { Menu, Bell } from 'lucide-react-native';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * TopAppBar — Sticky top header used across all HRMS screens.
 * 
 * From stitch code:
 *   header.w-full.sticky.top-0.z-50.bg-surface.border-b.border-outline-variant.h-14
 *   Left: menu icon + "Loomis HRMS"
 *   Right: notification bell (with optional red dot) + optional avatar
 *
 * Props:
 *   title           — string, defaults to "Loomis HRMS"
 *   onMenuPress     — callback for menu button
 *   onNotificationPress — callback for notification bell
 *   showNotificationDot — boolean, red dot on bell
 *   rightContent    — optional ReactNode for right side (e.g., avatar)
 *   className       — extra classes
 */
export function TopAppBar({
  title = 'Loomis HRMS',
  onMenuPress,
  onNotificationPress,
  showNotificationDot = false,
  rightContent,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className={cn(
        'w-full bg-surface border-b border-outline-variant flex-row justify-between items-center px-4 h-14',
        className
      )}
      style={{ backgroundColor: colors.surface }}
    >
      {/* Left: Menu + Title */}
      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={onMenuPress}
          className="active:opacity-80 p-1 rounded-full"
          hitSlop={12}
        >
          <Menu size={24} color={colors.onSurfaceVariant} />
        </Pressable>
        <Text
          className="font-bold text-primary"
          style={{ fontSize: 20, color: colors.primary }}
        >
          {title}
        </Text>
      </View>

      {/* Right: Notifications + Optional Content */}
      <View className="flex-row items-center gap-4">
        <Pressable
          onPress={onNotificationPress}
          className="active:opacity-80 relative p-1 rounded-full"
          hitSlop={12}
        >
          <Bell size={22} color={colors.onSurfaceVariant} />
          {showNotificationDot && (
            <View
              className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: colors.error,
                borderWidth: 2,
                borderColor: colors.surface,
              }}
            />
          )}
        </Pressable>
        {rightContent}
      </View>
    </View>
  );
}
