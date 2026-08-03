import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import { Svg, Circle } from 'react-native-svg';
import {
  Star,
  CheckCircle2,
  Clock3,
  Plus,
  LayoutDashboard,
  Calendar,
  Users,
  User,
} from 'lucide-react-native';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const LEAVE_BALANCES = [
  { type: 'Casual Leave', used: 9, total: 12, unit: 'DAYS' },
  { type: 'Sick Leave', used: 4, total: 8, unit: 'DAYS' },
];

const EARNED_LEAVE = { type: 'Earned Leave', balance: 15.5, unit: 'DAYS' };

const MY_APPLICATIONS = [
  {
    id: 'REQ-092',
    type: 'Casual Leave',
    status: 'Approved',
    dates: 'Oct 12-14',
    duration: '3 Days',
    reason: 'Family event out of town.',
  },
  {
    id: 'REQ-095',
    type: 'Sick Leave',
    status: 'Pending',
    dates: 'Nov 02',
    duration: '1 Day',
    reason: 'Dental appointment and recovery.',
  },
];

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function LeaveManagement() {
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

  const statusIcon = (status) => {
    if (status === 'Approved') {
      return <CheckCircle2 size={18} color={colors.primary} />;
    }
    return <Clock3 size={18} color={colors.tertiary} />;
  };

  const statusColor = (status) => {
    if (status === 'Approved') return colors.primary;
    return colors.tertiary;
  };

  const statusBg = (status) => {
    if (status === 'Approved') return colors.primaryContainer;
    return colors.tertiaryContainer;
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* TopAppBar */}
      <TopAppBar
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
      />

      {/* Main scrollable content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-4 py-6 gap-6">
          {/* Page Title */}
          <View className="gap-1">
            <Text
              className="font-bold"
              style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface, letterSpacing: -0.4 }}
            >
              Leave
            </Text>
            <Text
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurfaceVariant }}
            >
              Manage your time off balances and requests.
            </Text>
          </View>

          {/* ── Balances Section ── */}
          <View className="gap-4">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              Balances
            </Text>

            {/* 2-column grid for Casual & Sick Leave */}
            <View className="gap-4 flex-row">
              {LEAVE_BALANCES.map((item) => {
                const remaining = item.total - item.used;
                return (
                  <View
                    key={item.type}
                    className="flex-1 border rounded-xl p-4 items-center gap-3"
                    style={{
                      backgroundColor: colors.surfaceContainerLowest,
                      borderColor: colors.outlineVariant,
                    }}
                  >
                    {/* SVG Ring Chart */}
                    <View className="relative items-center justify-center">
                      <Svg width={80} height={80}>
                        {/* Track ring */}
                        <Circle
                          cx={40}
                          cy={40}
                          r={32}
                          stroke={colors.outlineVariant}
                          strokeWidth={8}
                          fill="transparent"
                        />
                        {/* Progress ring */}
                        <Circle
                          cx={40}
                          cy={40}
                          r={32}
                          stroke={colors.primary}
                          strokeWidth={8}
                          fill="transparent"
                          strokeDasharray={`${2 * Math.PI * 32}`}
                          strokeDashoffset={`${2 * Math.PI * 32 * (1 - item.used / item.total)}`}
                          strokeLinecap="round"
                          rotation={-90}
                          originX={40}
                          originY={40}
                        />
                      </Svg>
                      {/* Center text overlay */}
                      <View
                        className="absolute items-center justify-center"
                        style={{ width: 80, height: 80 }}
                      >
                        <Text
                          className="font-bold"
                          style={{ fontSize: 18, color: colors.onSurface }}
                        >
                          {remaining}
                        </Text>
                        <Text
                          style={{ fontSize: 10, color: colors.onSurfaceVariant }}
                        >
                          left
                        </Text>
                      </View>
                    </View>

                    {/* Label */}
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                    >
                      {item.type}
                    </Text>
                    <Text
                      style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                    >
                      {`${item.used} / ${item.total} ${item.unit}`}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Earned Leave — full-width card */}
            <View
              className="border rounded-xl p-4 flex-row items-center gap-4"
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              }}
            >
              {/* Star icon in a circle */}
              <View
                className="items-center justify-center rounded-full"
                style={{
                  width: 44,
                  height: 44,
                  backgroundColor: colors.secondaryContainer,
                }}
              >
                <Star size={22} color={colors.onSecondaryContainer} />
              </View>

              <View className="flex-1 gap-1">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                >
                  {EARNED_LEAVE.type}
                </Text>
                <Text
                  className="font-bold"
                  style={{ fontSize: 20, lineHeight: 28, color: colors.primary }}
                >
                  {`${EARNED_LEAVE.balance} ${EARNED_LEAVE.unit}`}
                </Text>
              </View>
            </View>
          </View>

          {/* ── My Applications Section ── */}
          <View className="gap-4">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              My Applications
            </Text>

            <View className="gap-3">
              {MY_APPLICATIONS.map((app) => (
                <View
                  key={app.id}
                  className="border rounded-xl p-4 gap-3"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  {/* Top row: type + status badge */}
                  <View className="flex-row items-center justify-between">
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
                    >
                      {app.type}
                    </Text>
                    <View
                      className="flex-row items-center gap-1.5 rounded-full px-3 py-1"
                      style={{ backgroundColor: statusBg(app.status) }}
                    >
                      {statusIcon(app.status)}
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 12, lineHeight: 16, color: statusColor(app.status) }}
                      >
                        {app.status}
                      </Text>
                    </View>
                  </View>

                  {/* Request ID */}
                  <Text
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    {app.id}
                  </Text>

                  {/* Dates + Duration */}
                  <View className="flex-row items-center gap-2">
                    <Text
                      style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                    >
                      {app.dates}
                    </Text>
                    <Text
                      style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
                    >
                      ({app.duration})
                    </Text>
                  </View>

                  {/* Reason */}
                  <Text
                    style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
                  >
                    {app.reason}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FAB — bottom-right */}
      <View
        className="absolute right-6 bottom-24 z-40"
        style={{ elevation: 8 }}
      >
        <Pressable
          onPress={() => {}}
          className="w-14 h-14 rounded-full items-center justify-center active:opacity-80"
          style={{
            backgroundColor: colors.primaryContainer,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <Plus size={24} color={colors.onPrimaryContainer} />
        </Pressable>
      </View>

      {/* Bottom Nav */}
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
