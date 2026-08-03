import React from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { TopAppBar } from '@/components/blocks/TopAppBar';
import { ClockInOut } from '@/components/blocks/ClockInOut';
import { GlanceWidget } from '@/components/blocks/GlanceWidget';
import { useSidebar, SidebarOverlay, Sidebar } from '@/components/blocks/Sidebar';
import { Icon } from '@/components/ui/icon';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning, Alex.';
  if (hour < 18) return 'Good afternoon, Alex.';
  return 'Good evening, Alex.';
}

function getDateString() {
  const now = new Date();
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
}

export default function HrmsDashboard() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const router = useRouter();
  const { isSidebarOpen, toggleSidebar, sidebarPosition } = useSidebar();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <TopAppBar onMenuPress={toggleSidebar} onNotificationPress={() => {}} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View className="px-4 py-4 gap-4">
          {/* Greeting */}
          <View className="gap-1">
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface, letterSpacing: -0.4, fontWeight: '700' }}
            >
              {getGreeting()}
            </Text>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurfaceVariant }}>
              {`Here's your summary for today, ${getDateString()}.`}
            </Text>
          </View>

          {/* Quick Actions (Bento Style) */}
          <View className="gap-4">
            <ClockInOut onPress={() => {}} />
            <View className="gap-4 flex-row">
              <Pressable
                onPress={() => router.push('/leave-apply')}
                className="flex-1 border rounded-xl p-4 flex-col items-start gap-2 active:opacity-80"
                style={{ backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant }}
              >
                <Icon icon="material-community:palm-tree" size={24} color={colors.secondary} />
                <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface, fontWeight: '600' }}>Apply Leave</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/appraisal')}
                className="flex-1 border rounded-xl p-4 flex-col items-start gap-2 active:opacity-80"
                style={{ backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant }}
              >
                <Icon icon="material-community:clipboard-check-outline" size={24} color={colors.primary} />
                <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface, fontWeight: '600' }}>Appraisal</Text>
              </Pressable>
            </View>
          </View>

          {/* At a Glance — Horizontal Scroll */}
          <View className="gap-2">
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface, fontWeight: '600' }}>At a Glance</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 16, paddingBottom: 4 }}
            >
              <GlanceWidget
                icon={<Icon icon="material-community:fire" size={16} color={colors.primary} />}
                label="Streak"
                value="12"
                unit="Days"
                bottomContent={
                  <View className="w-full h-1 rounded-full mt-2" style={{ backgroundColor: colors.surfaceVariant }}>
                    <View className="h-full rounded-full" style={{ width: '75%', backgroundColor: colors.primary }} />
                  </View>
                }
              />
              <GlanceWidget
                icon={<Icon icon="material-community:calendar-check" size={16} color={colors.primary} />}
                label="PTO Left"
                value="8.5"
                unit="Days"
                bottomContent={
                  <Text className="mt-2" style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}>Resets Jan 1</Text>
                }
              />
              <GlanceWidget
                icon={<Icon icon="material-community:party-popper" size={16} color={colors.tertiary} />}
                label="Next Hol"
                value="Thanksgiving"
                iconColor={colors.tertiary}
                bottomContent={
                  <Text className="mt-2" style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}>Nov 23</Text>
                }
              />
            </ScrollView>
          </View>

          {/* Up Next */}
          <View className="gap-2">
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface, fontWeight: '600' }}>Up Next</Text>
            <View
              className="border rounded-xl p-4 flex-row items-center gap-4"
              style={{ backgroundColor: colors.surfaceContainerLowest, borderColor: colors.outlineVariant }}
            >
              <View
                className="rounded-lg p-2 items-center justify-center"
                style={{ backgroundColor: colors.secondaryContainer, minWidth: 64 }}
              >
                <Text style={{ fontSize: 11, letterSpacing: 0.08, color: colors.onSecondaryContainer, fontWeight: '700' }}>OCT</Text>
                <Text style={{ fontSize: 24, lineHeight: 32, color: colors.onSecondaryContainer, fontWeight: '600' }}>27</Text>
              </View>
              <View className="flex-1 gap-1">
                <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface, fontWeight: '600' }}>Q3 Performance Review</Text>
                <View className="flex-row items-center gap-1">
                  <Icon icon="material-community:clock-outline" size={14} color={colors.onSurfaceVariant} />
                  <Text style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}>10:00 AM - 11:00 AM</Text>
                </View>
              </View>
              <Pressable className="p-2 rounded-full active:opacity-70" hitSlop={8}>
                <Icon icon="material-community:chevron-right" size={20} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sidebar */}
      <SidebarOverlay visible={isSidebarOpen} onPress={toggleSidebar} />
      <Sidebar isDark={isDark} colors={colors} sidebarPosition={sidebarPosition} toggleSidebar={toggleSidebar} />
    </View>
  );
}
