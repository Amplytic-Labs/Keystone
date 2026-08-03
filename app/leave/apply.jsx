import React, { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { Input } from '../../components/ui/input';
import { Switch } from '../../components/ui/switch';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { hexToRgba } from '../../lib/color-utils';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Info,
  LayoutDashboard,
  Calendar,
  Users,
  User,
} from 'lucide-react-native';

/**
 * Apply for Leave — Screen 6
 *
 * From stitch code (apply_for_leave/code.html):
 *   - TopAppBar with back arrow + "Request Leave" title + notifications
 *   - Available Balance section: 3-col grid (Casual 05, Sick 08, Earned 12)
 *     with "FY 2024-25" badge
 *   - Leave Form in a card:
 *     - Leave Type: select dropdown (Casual, Sick, Earned)
 *     - Start Date: date input
 *     - End Date: date input
 *     - Half Day Toggle: Switch with label and description
 *     - Reason: textarea input
 *     - Calculation summary: "Requested Duration 0.0 Days" with auto-calc note
 *     - Submit button: bg-primary-container, "Submit Request"
 *   - Informational footer with info icon + policy text
 *   - BottomNavBar: Leave tab active
 */

const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave'];

const BALANCE_DATA = [
  { type: 'Casual', balance: '05' },
  { type: 'Sick', balance: '08' },
  { type: 'Earned', balance: '12' },
];

export default function ApplyForLeave() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  // Form state
  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [halfDay, setHalfDay] = useState(false);
  const [reason, setReason] = useState('');

  // Navigation tabs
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

  // Calculate requested duration (mock logic)
  const requestedDuration = halfDay ? '0.5' : '0.0';

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* ── Top App Bar ── */}
      <View
        className="w-full flex-row justify-between items-center px-4 h-14 border-b border-outline-variant"
        style={{ backgroundColor: colors.surface, borderBottomColor: colors.outlineVariant }}
      >
        {/* Left: Back arrow + Title */}
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => {}}
            className="active:opacity-80 p-1 rounded-full"
            hitSlop={12}
          >
            <ArrowLeft size={24} color={colors.onSurfaceVariant} />
          </Pressable>
          <Text
            className="font-bold"
            style={{ fontSize: 20, color: colors.onSurface }}
          >
            Request Leave
          </Text>
        </View>

        {/* Right: Notification bell */}
        <Pressable
          onPress={() => {}}
          className="active:opacity-80 p-1 rounded-full"
          hitSlop={12}
        >
          <Bell size={22} color={colors.onSurfaceVariant} />
        </Pressable>
      </View>

      {/* ── Main Scrollable Content ── */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-4 py-5 gap-5">

          {/* ── Available Balance Section ── */}
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
              >
                Available Balance
              </Text>
              {/* FY Badge */}
              <View
                className="px-3 py-1 rounded-full"
                style={{ backgroundColor: hexToRgba(colors.primary, 0.12) }}
              >
                <Text
                  className="font-medium"
                  style={{ fontSize: 12, lineHeight: 16, color: colors.primary }}
                >
                  FY 2024-25
                </Text>
              </View>
            </View>

            {/* 3-column balance grid */}
            <View className="flex-row gap-3">
              {BALANCE_DATA.map((item) => (
                <View
                  key={item.type}
                  className="flex-1 rounded-xl p-3 items-center"
                  style={{ backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant, borderWidth: 1 }}
                >
                  <Text
                    className="font-medium"
                    style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                  >
                    {item.type}
                  </Text>
                  <Text
                    className="font-bold"
                    style={{ fontSize: 28, lineHeight: 36, color: colors.primary }}
                  >
                    {item.balance}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Leave Form Card ── */}
          <View
            className="rounded-xl p-5 gap-5"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
              borderWidth: 1,
            }}
          >
            {/* Card Title */}
            <Text
              className="font-semibold"
              style={{ fontSize: 18, lineHeight: 24, color: colors.onSurface }}
            >
              Leave Details
            </Text>

            {/* ── Leave Type Dropdown ── */}
            <View className="gap-1.5">
              <Text
                className="font-medium"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
              >
                Leave Type
              </Text>
              <Pressable
                onPress={() => setDropdownOpen(!dropdownOpen)}
                className="flex-row items-center justify-between rounded-md border px-3 h-11 active:opacity-80"
                style={{
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                  borderWidth: 1,
                }}
              >
                <Text
                  style={{ fontSize: 16, lineHeight: 22, color: colors.onSurface }}
                >
                  {leaveType}
                </Text>
                {dropdownOpen
                  ? <ChevronUp size={18} color={colors.onSurfaceVariant} />
                  : <ChevronDown size={18} color={colors.onSurfaceVariant} />
                }
              </Pressable>

              {/* Dropdown options */}
              {dropdownOpen && (
                <View
                  className="rounded-md overflow-hidden"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                    borderWidth: 1,
                  }}
                >
                  {LEAVE_TYPES.map((type, idx) => {
                    const isSelected = leaveType === type;
                    return (
                      <Pressable
                        key={type}
                        onPress={() => {
                          setLeaveType(type);
                          setDropdownOpen(false);
                        }}
                        className="px-3 py-3 active:opacity-70"
                        style={{
                          borderBottomWidth: idx < LEAVE_TYPES.length - 1 ? 1 : 0,
                          borderBottomColor: colors.outlineVariant,
                          backgroundColor: isSelected
                            ? hexToRgba(colors.primary, 0.08)
                            : 'transparent',
                        }}
                      >
                        <Text
                          className={isSelected ? 'font-semibold' : 'font-normal'}
                          style={{
                            fontSize: 16,
                            lineHeight: 22,
                            color: isSelected ? colors.primary : colors.onSurface,
                          }}
                        >
                          {type}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* ── Start Date ── */}
            <View className="gap-1.5">
              <Text
                className="font-medium"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
              >
                Start Date
              </Text>
              <Pressable
                onPress={() => {}}
                className="flex-row items-center gap-2 rounded-md border px-3 h-11 active:opacity-80"
                style={{
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                  borderWidth: 1,
                }}
              >
                <CalendarDays size={18} color={colors.onSurfaceVariant} />
                <Text
                  style={{
                    fontSize: 16,
                    lineHeight: 22,
                    color: startDate ? colors.onSurface : colors.onSurfaceVariant,
                    flex: 1,
                  }}
                >
                  {startDate || 'Select start date'}
                </Text>
              </Pressable>
            </View>

            {/* ── End Date ── */}
            <View className="gap-1.5">
              <Text
                className="font-medium"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
              >
                End Date
              </Text>
              <Pressable
                onPress={() => {}}
                className="flex-row items-center gap-2 rounded-md border px-3 h-11 active:opacity-80"
                style={{
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                  borderWidth: 1,
                }}
              >
                <CalendarDays size={18} color={colors.onSurfaceVariant} />
                <Text
                  style={{
                    fontSize: 16,
                    lineHeight: 22,
                    color: endDate ? colors.onSurface : colors.onSurfaceVariant,
                    flex: 1,
                  }}
                >
                  {endDate || 'Select end date'}
                </Text>
              </Pressable>
            </View>

            {/* ── Half Day Toggle ── */}
            <View
              className="flex-row items-start justify-between gap-3 rounded-lg p-3"
              style={{ backgroundColor: hexToRgba(colors.primary, 0.06) }}
            >
              <View className="flex-1 gap-0.5">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                >
                  Half Day
                </Text>
                <Text
                  style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                >
                  Apply for half-day leave only
                </Text>
              </View>
              <Switch
                checked={halfDay}
                onCheckedChange={setHalfDay}
              />
            </View>

            {/* ── Reason ── */}
            <View className="gap-1.5">
              <Text
                className="font-medium"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
              >
                Reason
              </Text>
              <Input
                multiline
                numberOfLines={4}
                placeholder="Enter reason for leave"
                value={reason}
                onChangeText={setReason}
                style={{
                  color: colors.onSurface,
                  borderColor: colors.outlineVariant,
                  backgroundColor: colors.surfaceContainerLow,
                  textAlignVertical: 'top',
                  minHeight: 80,
                }}
                placeholderTextColor={colors.onSurfaceVariant}
              />
            </View>

            {/* ── Calculation Summary ── */}
            <View
              className="rounded-lg p-3 flex-row items-center justify-between"
              style={{ backgroundColor: colors.surfaceContainerLow }}
            >
              <Text
                className="font-medium"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
              >
                Requested Duration
              </Text>
              <Text
                className="font-bold"
                style={{ fontSize: 16, lineHeight: 22, color: colors.primary }}
              >
                {requestedDuration} Days
              </Text>
            </View>
            <Text
              style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
            >
              {'Duration is auto-calculated based on start & end dates (excl. weekends & holidays).'}
            </Text>

            {/* ── Submit Button ── */}
            <Pressable
              onPress={() => {}}
              className="rounded-xl py-3.5 items-center justify-center active:opacity-80"
              style={{ backgroundColor: colors.primaryContainer }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 22, color: colors.onPrimaryContainer }}
              >
                Submit Request
              </Text>
            </Pressable>
          </View>

          {/* ── Informational Footer ── */}
          <View
            className="flex-row items-start gap-2 rounded-lg p-3"
            style={{ backgroundColor: hexToRgba(colors.secondary, 0.08) }}
          >
            <Info size={18} color={colors.secondary} style={{ marginTop: 2 }} />
            <Text
              style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant, flex: 1 }}
            >
              Leave requests are subject to manager approval. Please refer to the company leave policy for detailed rules on carry-forward and encashment.
            </Text>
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
