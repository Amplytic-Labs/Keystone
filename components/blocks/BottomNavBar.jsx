import React from 'react';
import { View, Pressable } from 'react-native';
import { Text } from '../ui/text';
import { cn } from '../../lib/utils';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';

/**
 * BottomNavBar — Mobile bottom navigation bar.
 *
 * From stitch code:
 *   nav.fixed.bottom-0.w-full.z-50.bg-surface.border-t.border-outline-variant.shadow-lg
 *   flex.justify-around.items-center.h-16
 *   Active: bg-primary-fixed text-on-primary-fixed rounded-xl px-4 py-1.5
 *   Inactive: text-on-surface-variant px-4 py-1.5
 *
 * Props:
 *   tabs         — array of { key, label, icon: ReactNode, activeIcon: ReactNode }
 *   activeTab    — string, key of active tab
 *   onTabPress   — callback(key)
 *   className    — extra classes
 */
export function BottomNavBar({
  tabs = [],
  activeTab,
  onTabPress,
  className,
}) {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  return (
    <View
      className={cn(
        'w-full bg-surface-container-lowest border-t border-outline-variant flex-row justify-around items-center h-16 px-4',
        className
      )}
      style={{ backgroundColor: colors.surfaceContainerLowest }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress?.(tab.key)}
            className={cn(
              'flex-col items-center justify-center px-4 py-1.5 rounded-xl active:opacity-80',
            )}
            style={isActive ? {
              backgroundColor: colors.secondaryContainer,
            } : {}}
            hitSlop={8}
          >
            {isActive ? (tab.activeIcon || tab.icon) : tab.icon}
            <Text
              className="font-bold uppercase mt-1"
              style={{
                fontSize: 10,
                letterSpacing: 0.08,
                color: isActive
                  ? colors.onSecondaryContainer
                  : colors.onSurfaceVariant,
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
