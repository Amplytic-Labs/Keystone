import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { hexToRgba } from '../../lib/color-utils';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  Calendar,
  Filter,
  DollarSign,
  Users,
  Clock3,
  MapPin,
  LayoutDashboard,
  CalendarDays,
  UsersRound,
  User,
  Wallet,
} from 'lucide-react-native';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const EMPLOYEES = [
  {
    name: 'Sarah Jenkins',
    empId: 'EMP-0142',
    role: 'Senior Engineer',
    status: 'READY',
    gross: '$8,500',
    net: '$6,240',
    lop: 0,
  },
  {
    name: 'Michael Chang',
    empId: 'EMP-0188',
    role: 'Product Manager',
    status: 'REVIEW',
    gross: '$9,200',
    net: '$6,520',
    lop: 2,
  },
  {
    name: 'Emily Rodriguez',
    empId: 'EMP-0210',
    role: 'UI Designer',
    status: 'READY',
    gross: '$7,100',
    net: '$5,310',
    lop: 0,
  },
];

const WARNING_COLOR = '#855300';

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function PayrollRun() {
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
      icon: <CalendarDays size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <CalendarDays size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'recruit',
      label: 'Recruit',
      icon: <UsersRound size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <UsersRound size={20} color={colors.onSecondaryContainer} />,
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: <User size={20} color={colors.onSurfaceVariant} />,
      activeIcon: <User size={20} color={colors.onSecondaryContainer} />,
    },
  ];

  const statusColor = (status) => {
    if (status === 'READY') return colors.primary;
    if (status === 'REVIEW') return WARNING_COLOR;
    return colors.onSurfaceVariant;
  };

  const statusBg = (status) => {
    if (status === 'READY') return hexToRgba(colors.primary, 0.12);
    if (status === 'REVIEW') return hexToRgba(WARNING_COLOR, 0.12);
    return hexToRgba(colors.onSurfaceVariant, 0.08);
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
        contentContainerStyle={{ paddingBottom: 160 }}
      >
        <View className="px-4 py-6 gap-6">
          {/* Page Title */}
          <View className="gap-1">
            <Text
              className="font-bold"
              style={{ fontSize: 32, lineHeight: 40, color: colors.onSurface, letterSpacing: -0.4 }}
            >
              Payroll Run
            </Text>
            <Text
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurfaceVariant }}
            >
              Process and manage employee payroll.
            </Text>
          </View>

          {/* ── Period Selector ── */}
          <Pressable
            onPress={() => {}}
            className="flex-row items-center justify-between border rounded-xl px-4 py-3"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            }}
          >
            <View className="gap-0.5">
              <Text
                className="font-semibold"
                style={{ fontSize: 11, lineHeight: 16, color: colors.onSurfaceVariant, letterSpacing: 0.5 }}
              >
                PAYROLL CYCLE
              </Text>
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
              >
                October 2023
              </Text>
            </View>
            <View
              className="items-center justify-center rounded-full"
              style={{ width: 36, height: 36, backgroundColor: hexToRgba(colors.primary, 0.1) }}
            >
              <Calendar size={18} color={colors.primary} />
            </View>
          </Pressable>

          {/* ── Summary Card ── */}
          <View
            className="border rounded-xl p-4 gap-4"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            }}
          >
            {/* Total Payable */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3">
                <View
                  className="items-center justify-center rounded-full"
                  style={{ width: 40, height: 40, backgroundColor: hexToRgba(colors.primary, 0.12) }}
                >
                  <DollarSign size={20} color={colors.primary} />
                </View>
                <View className="gap-0.5">
                  <Text
                    style={{ fontSize: 11, lineHeight: 16, color: colors.onSurfaceVariant, letterSpacing: 0.5 }}
                  >
                    TOTAL PAYABLE
                  </Text>
                  <Text
                    className="font-bold"
                    style={{ fontSize: 20, lineHeight: 28, color: colors.onSurface }}
                  >
                    $154,200.00
                  </Text>
                </View>
              </View>
            </View>

            {/* Active Employees + Pending Runs */}
            <View className="flex-row gap-4">
              <View className="flex-1 flex-row items-center gap-2">
                <Users size={16} color={colors.primary} />
                <View className="gap-0.5">
                  <Text
                    style={{ fontSize: 11, lineHeight: 14, color: colors.onSurfaceVariant, letterSpacing: 0.3 }}
                  >
                    ACTIVE EMPLOYEES
                  </Text>
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 16, lineHeight: 20, color: colors.onSurface }}
                  >
                    42
                  </Text>
                </View>
              </View>
              <View className="flex-1 flex-row items-center gap-2">
                <Clock3 size={16} color={WARNING_COLOR} />
                <View className="gap-0.5">
                  <Text
                    style={{ fontSize: 11, lineHeight: 14, color: colors.onSurfaceVariant, letterSpacing: 0.3 }}
                  >
                    Pending Runs
                  </Text>
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 16, lineHeight: 20, color: colors.onSurface }}
                  >
                    3
                  </Text>
                </View>
              </View>
            </View>

            {/* Branch */}
            <View className="flex-row items-center gap-2">
              <MapPin size={14} color={colors.onSurfaceVariant} />
              <Text
                style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
              >
                San Francisco Branch
              </Text>
            </View>
          </View>

          {/* ── Draft Payroll Section ── */}
          <View className="gap-4">
            <View className="flex-row items-center justify-between">
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
              >
                Draft Payroll
              </Text>
              <Pressable
                onPress={() => {}}
                className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5"
                style={{ backgroundColor: hexToRgba(colors.primary, 0.08) }}
                hitSlop={8}
              >
                <Filter size={14} color={colors.primary} />
                <Text
                  className="font-semibold"
                  style={{ fontSize: 12, lineHeight: 16, color: colors.primary }}
                >
                  Filter
                </Text>
              </Pressable>
            </View>

            <View className="gap-3">
              {EMPLOYEES.map((emp) => (
                <View
                  key={emp.empId}
                  className="border rounded-xl p-4 gap-3"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  {/* Top row: Name + Status badge */}
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3">
                      {/* Avatar placeholder */}
                      <View
                        className="items-center justify-center rounded-full"
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: hexToRgba(colors.primary, 0.1),
                        }}
                      >
                        <Text
                          className="font-semibold"
                          style={{ fontSize: 16, color: colors.primary }}
                        >
                          {emp.name.charAt(0)}
                        </Text>
                      </View>
                      <View className="gap-0.5">
                        <Text
                          className="font-semibold"
                          style={{ fontSize: 15, lineHeight: 20, color: colors.onSurface }}
                        >
                          {emp.name}
                        </Text>
                        <Text
                          style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                        >
                          {emp.empId} · {emp.role}
                        </Text>
                      </View>
                    </View>
                    <View
                      className="rounded-full px-3 py-1"
                      style={{ backgroundColor: statusBg(emp.status) }}
                    >
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 11, lineHeight: 16, color: statusColor(emp.status), letterSpacing: 0.3 }}
                      >
                        {emp.status}
                      </Text>
                    </View>
                  </View>

                  {/* Pay details row */}
                  <View
                    className="rounded-lg p-3 gap-2"
                    style={{ backgroundColor: hexToRgba(colors.onSurface, 0.03) }}
                  >
                    <View className="flex-row justify-between">
                      <Text
                        style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                      >
                        Gross Pay
                      </Text>
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 13, lineHeight: 18, color: colors.onSurface }}
                      >
                        {emp.gross}
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <Text
                        style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                      >
                        Net Pay
                      </Text>
                      <Text
                        className="font-bold"
                        style={{ fontSize: 13, lineHeight: 18, color: colors.primary }}
                      >
                        {emp.net}
                      </Text>
                    </View>
                    <View className="flex-row justify-between">
                      <Text
                        style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                      >
                        LOP Days
                      </Text>
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 13, lineHeight: 18, color: emp.lop > 0 ? WARNING_COLOR : colors.onSurface }}
                      >
                        {emp.lop}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Fixed "Run Payroll" button at bottom — NO linear gradient, solid bg */}
      <View
        className="absolute bottom-16 left-0 right-0 z-40 px-4 pt-4 pb-3"
        style={{ backgroundColor: hexToRgba(colors.surface, 0.95) }}
      >
        <Pressable
          onPress={() => {}}
          className="w-full rounded-xl py-4 items-center justify-center active:opacity-80"
          style={{
            backgroundColor: colors.primaryContainer,
          }}
        >
          <View className="flex-row items-center gap-2">
            <Wallet size={18} color={colors.onPrimaryContainer} />
            <Text
              className="font-bold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onPrimaryContainer, letterSpacing: 0.3 }}
            >
              Run Payroll
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Bottom Nav */}
      <View className="absolute bottom-0 left-0 right-0 z-50">
        <BottomNavBar
          tabs={navTabs}
          activeTab="dashboard"
          onTabPress={() => {}}
        />
      </View>
    </View>
  );
}
