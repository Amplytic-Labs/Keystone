import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '@/components/ui/text';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { hexToRgba } from '@/lib/color-utils';
import { TopAppBar } from '@/components/blocks/TopAppBar';
import { ClockInOut } from '@/components/blocks/ClockInOut';
import { GlanceWidget } from '@/components/blocks/GlanceWidget';
import { Icon } from '@/components/ui/icon';

/**
 * HRMS Dashboard — Screen 2
 *
 * From stitch code (hrms_dashboard/code.html):
 *   - TopAppBar (h-12, border-surface-border)
 *   - Greeting: "Good morning, Alex." + subtitle with date
 *   - Clock In/Out: full-width primary-container button
 *   - Secondary Actions: Apply Leave + Appraisal (2-col grid)
 *   - At a Glance: horizontal scroll widgets (Streak, PTO Left, Next Hol)
 *   - Up Next: event card with date block + chevron
 *   - BottomNavBar (4 tabs)
 */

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
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* TopAppBar — h-12 variant */}
      <TopAppBar
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
      />

      {/* Main scrollable content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-4 py-4 gap-4">
          {/* Personalized Greeting */}
          <View className="gap-1">
            <Text
              className="font-bold"
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface, letterSpacing: -0.4 }}
            >
              {getGreeting()}
            </Text>
            <Text
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurfaceVariant }}
            >
              {`Here's your summary for today, ${getDateString()}.`}
            </Text>
          </View>

          {/* Quick Actions (Bento Style) */}
          <View className="gap-4">
            {/* Clock In/Out — full width */}
            <ClockInOut onPress={() => {}} />

            {/* Secondary Actions — 2 col */}
            <View className="gap-4 flex-row">
              {/* Apply Leave */}
              <Pressable
                className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex-col items-start gap-2 active:opacity-80"
                style={{ borderColor: colors.surfaceBorder }}
              >
                <Icon icon="material-community:palm-tree" size={24} color={colors.secondary} />
                <Text
                  className="font-semibold"
                  style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
                >
                  Apply Leave
                </Text>
              </Pressable>

              {/* Appraisal */}
              <Pressable
                className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex-col items-start gap-2 active:opacity-80"
                style={{ borderColor: colors.surfaceBorder }}
              >
                <Icon icon="material-community:clipboard-check-outline" size={24} color={colors.primary} />
                <Text
                  className="font-semibold"
                  style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
                >
                  Appraisal
                </Text>
              </Pressable>
            </View>
          </View>

          {/* At a Glance — Horizontal Scroll */}
          <View className="gap-2">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              At a Glance
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 16, paddingHorizontal: 0, paddingBottom: 4 }}
            >
              {/* Streak Widget */}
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

              {/* PTO Left Widget */}
              <GlanceWidget
                icon={<Icon icon="material-community:calendar-check" size={16} color={colors.primary} />}
                label="PTO Left"
                value="8.5"
                unit="Days"
                bottomContent={
                  <Text
                    className="mt-2"
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    Resets Jan 1
                  </Text>
                }
              />

              {/* Next Holiday Widget */}
              <GlanceWidget
                icon={<Icon icon="material-community:party-popper" size={16} color={colors.tertiary} />}
                label="Next Hol"
                value="Thanksgiving"
                iconColor={colors.tertiary}
                bottomContent={
                  <Text
                    className="mt-2"
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    Nov 23
                  </Text>
                }
              />
            </ScrollView>
          </View>

          {/* Up Next — Event Card */}
          <View className="gap-2">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              Up Next
            </Text>
            <View
              className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex-row items-center gap-4"
              style={{ borderColor: colors.surfaceBorder }}
            >
              {/* Date Block */}
              <View
                className="rounded-lg p-2 items-center justify-center"
                style={{
                  backgroundColor: colors.secondaryContainer,
                  minWidth: 64,
                }}
              >
                <Text
                  className="font-bold uppercase"
                  style={{ fontSize: 11, letterSpacing: 0.08, color: colors.onSecondaryContainer }}
                >
                  Oct
                </Text>
                <Text
                  className="font-semibold"
                  style={{ fontSize: 24, lineHeight: 32, color: colors.onSecondaryContainer }}
                >
                  27
                </Text>
              </View>

              {/* Event Info */}
              <View className="flex-1 gap-1">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
                >
                  Q3 Performance Review
                </Text>
                <View className="flex-row items-center gap-1">
                  <Icon icon="material-community:clock-outline" size={14} color={colors.onSurfaceVariant} />
                  <Text
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    10:00 AM - 11:00 AM
                  </Text>
                </View>
              </View>

              {/* Chevron */}
              <Pressable className="p-2 rounded-full active:opacity-70" hitSlop={8}>
                <Icon icon="material-community:chevron-right" size={20} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
