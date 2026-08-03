import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { hexToRgba } from '../../lib/color-utils';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  CheckCircle,
  Palmtree,
  CalendarDays,
  MessageSquare,
  LayoutDashboard,
  Calendar,
  Users,
  User,
} from 'lucide-react-native';

/**
 * Request Submitted — Screen 12
 *
 * Success confirmation screen after submitting a leave request.
 *   - TopAppBar
 *   - Success state: centered check circle + title + description
 *   - Summary card with PENDING badge
 *   - Action buttons: Back to Dashboard + View My Requests
 *   - BottomNavBar (Leave active)
 */

export default function RequestSubmitted() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  const navTabs = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <LayoutDashboard size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'leave',
      label: 'Leave',
      icon: <Calendar size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <Calendar size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'recruit',
      label: 'Recruit',
      icon: <Users size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <Users size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: <User size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <User size={20} color={colors.onSecondaryContainer} />,
    },
  ];

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* ── Top App Bar ── */}
      <TopAppBar
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
      />

      {/* ── Main Scrollable Content ── */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-4 py-6 gap-6">

          {/* ── Success State ── */}
          <View className="items-center gap-4 pt-4">
            {/* Check Circle Icon Container */}
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 80,
                height: 80,
                backgroundColor: hexToRgba(colors.primary, 0.1),
              }}
            >
              <CheckCircle size={40} color={colors.primary} />
            </View>

            {/* Title */}
            <Text
              className="font-bold text-center"
              style={{ fontSize: 28, lineHeight: 36, color: colors.onSurface, letterSpacing: -0.4 }}
            >
              Request Submitted
            </Text>

            {/* Description */}
            <Text
              className="text-center"
              style={{
                fontSize: 16,
                lineHeight: 24,
                color: colors.onSurfaceVariant,
                maxWidth: 320,
              }}
            >
              Your leave request for 2.0 days (Oct 12 - Oct 13) has been sent to Sarah Jenkins for approval.
            </Text>
          </View>

          {/* ── Summary Card ── */}
          <View
            className="rounded-xl gap-4"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
              borderWidth: 1,
              padding: 20,
            }}
          >
            {/* Header: REQUEST SUMMARY + PENDING Badge */}
            <View className="flex-row items-center justify-between">
              <Text
                className="font-semibold"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant, letterSpacing: 0.5 }}
              >
                REQUEST SUMMARY
              </Text>
              <View
                className="rounded-full px-3 py-1"
                style={{ backgroundColor: hexToRgba(colors.tertiary, 0.12) }}
              >
                <Text
                  className="font-semibold"
                  style={{ fontSize: 12, lineHeight: 16, color: colors.tertiary }}
                >
                  PENDING
                </Text>
              </View>
            </View>

            {/* Separator */}
            <View style={{ height: 1, backgroundColor: colors.outlineVariant }} />

            {/* Row: Leave Type */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3">
                <View
                  className="items-center justify-center rounded-lg"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: hexToRgba(colors.primary, 0.1),
                  }}
                >
                  <Palmtree size={18} color={colors.primary} />
                </View>
                <View>
                  <Text
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    Leave Type
                  </Text>
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 15, lineHeight: 22, color: colors.onSurface }}
                  >
                    Annual Vacation
                  </Text>
                </View>
              </View>
            </View>

            {/* Row: Dates */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3">
                <View
                  className="items-center justify-center rounded-lg"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: hexToRgba(colors.primary, 0.1),
                  }}
                >
                  <CalendarDays size={18} color={colors.primary} />
                </View>
                <View>
                  <Text
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    Dates
                  </Text>
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 15, lineHeight: 22, color: colors.onSurface }}
                  >
                    Oct 12, 2023 - Oct 13, 2023
                  </Text>
                </View>
              </View>
            </View>

            {/* Row: Reason */}
            <View className="flex-row items-start justify-between">
              <View className="flex-row items-start gap-3 flex-1">
                <View
                  className="items-center justify-center rounded-lg"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: hexToRgba(colors.primary, 0.1),
                  }}
                >
                  <MessageSquare size={18} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    Reason
                  </Text>
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 15, lineHeight: 22, color: colors.onSurface }}
                  >
                    Family gathering and personal downtime.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ── Action Buttons ── */}
          <View className="gap-3">
            {/* Primary: Back to Dashboard */}
            <Pressable
              onPress={() => {}}
              className="rounded-xl py-3.5 items-center justify-center active:opacity-80"
              style={{ backgroundColor: colors.primary }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 22, color: colors.onPrimary }}
              >
                Back to Dashboard
              </Text>
            </Pressable>

            {/* Outline: View My Requests */}
            <Pressable
              onPress={() => {}}
              className="rounded-xl py-3.5 items-center justify-center active:opacity-80"
              style={{
                backgroundColor: 'transparent',
                borderColor: colors.outline,
                borderWidth: 1,
              }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 22, color: colors.primary }}
              >
                View My Requests
              </Text>
            </Pressable>
          </View>

        </View>
      </ScrollView>

      {/* ── Bottom Nav Bar ── */}
      <View className="absolute bottom-0 left-0 right-0 z-50">
        <BottomNavBar
          tabs={navTabs}
          activeTab="leave"
          onTabPress={() => {}}
        />
      </View>
    </View>
  );
}
