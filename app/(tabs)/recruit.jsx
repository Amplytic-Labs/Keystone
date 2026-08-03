import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { Icon } from '@/components/ui/icon';
import { useSidebar, SidebarOverlay, Sidebar } from '@/components/blocks/Sidebar';

/**
 * Recruit Tab — Placeholder screen.
 * Will be implemented in a future iteration.
 */
export default function RecruitScreen() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const { isSidebarOpen, toggleSidebar, sidebarPosition } = useSidebar();

  return (
    <View
      className="flex-1 items-center justify-center gap-4"
      style={{ backgroundColor: colors.background }}
    >
      <Icon icon="material-community:account-group-outline" size={48} color={colors.onSurfaceVariant} />
      <Text
        className="font-semibold"
        style={{ fontSize: 20, color: colors.onSurfaceVariant }}
      >
        Recruit
      </Text>
      <Text
        style={{ fontSize: 14, color: colors.onSurfaceVariant, opacity: 0.7 }}
      >
        Coming soon
      </Text>
      <SidebarOverlay visible={isSidebarOpen} onPress={toggleSidebar} />
      <Sidebar isDark={isDark} colors={colors} sidebarPosition={sidebarPosition} toggleSidebar={toggleSidebar} />
    </View>
  );
}
