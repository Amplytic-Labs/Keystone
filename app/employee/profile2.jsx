import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { InfoCard } from '../../components/blocks/InfoCard';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  LayoutDashboard,
  Calendar,
  Users,
  User,
  MessageCircle,
  Download,
  FileText,
} from 'lucide-react-native';

/**
 * Employee Profile 2 — Screen 4
 *
 * From stitch code (employee_profile_2/code.html):
 *   - TopAppBar (h-12, menu + "Loomis HRMS" + notifications)
 *   - Profile Header: centered avatar (w-24 h-24) with green online dot,
 *     name "Alexander Mercer", EMP-0001 badge, "Senior HR Associate" subtitle
 *   - Quick Status: 2-col grid — Status (Active badge) + Joined ("Jan 15, 2020")
 *   - Personal Information: bento-card with label/value rows
 *   - Employment Details: bento-card with Department, Branch, Reporting Manager
 *   - Documents: bento-card with document rows + download icon
 *   - "Edit Profile" button (w-full, bg-primary, text-on-primary)
 *   - BottomNavBar (Profile tab active)
 */

export default function EmployeeProfile2() {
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

  /** Reusable bento-card wrapper (matches InfoCard outer shell) */
  const BentoCard = ({ title, editLabel, onEdit, children }) => (
    <View
      className="border rounded-lg p-4"
      style={{
        backgroundColor: colors.surfaceContainerLowest,
        borderColor: colors.outlineVariant,
      }}
    >
      {/* Header */}
      <View className="flex-row justify-between items-center mb-3">
        <Text
          className="font-semibold"
          style={{ fontSize: 18, lineHeight: 24, color: colors.onSurface }}
        >
          {title}
        </Text>
        {editLabel && (
          <Pressable onPress={onEdit} className="active:opacity-70">
            <Text
              className="font-medium"
              style={{ fontSize: 14, letterSpacing: 0.05, color: colors.primary }}
            >
              {editLabel}
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );

  /** Label-value row */
  const LabelRow = ({ label, value }) => (
    <View className="flex-col mb-3">
      <Text
        className="font-bold uppercase mb-1"
        style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
      >
        {label}
      </Text>
      <Text style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}>
        {value}
      </Text>
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      {/* TopAppBar */}
      <TopAppBar
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
        showNotificationDot
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* ─── Profile Header Section ─── */}
        <View className="items-center pt-6 pb-4 px-4">
          {/* Avatar with online dot */}
          <View className="relative mb-3">
            <View
              className="w-24 h-24 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.primaryContainer }}
            >
              <Text
                className="font-bold"
                style={{ fontSize: 32, color: colors.onPrimaryContainer }}
              >
                AM
              </Text>
            </View>
            {/* Green online indicator dot */}
            <View
              className="absolute bottom-1 right-1 w-4 h-4 rounded-full"
              style={{
                backgroundColor: '#22c55e',
                borderWidth: 2.5,
                borderColor: colors.surface,
              }}
            />
          </View>

          {/* Name */}
          <Text
            className="font-bold"
            style={{ fontSize: 24, lineHeight: 32, color: colors.onSurface }}
          >
            Alexander Mercer
          </Text>

          {/* EMP-0001 Badge + Role subtitle */}
          <View className="flex-row items-center gap-2 mt-1.5">
            <View
              className="px-2.5 py-0.5 rounded"
              style={{ backgroundColor: colors.secondaryContainer }}
            >
              <Text
                className="font-bold"
                style={{ fontSize: 12, color: colors.onSecondaryContainer }}
              >
                EMP-0001
              </Text>
            </View>
            <Text
              className="font-medium"
              style={{ fontSize: 14, color: colors.onSurfaceVariant }}
            >
              Senior HR Associate
            </Text>
          </View>
        </View>

        {/* ─── Quick Status Grid ─── */}
        <View className="flex-row gap-3 px-4 mb-4">
          {/* Status Card */}
          <View
            className="flex-1 border rounded-lg p-3"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            }}
          >
            <Text
              className="font-bold uppercase mb-1.5"
              style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
            >
              Status
            </Text>
            <View
              className="self-start px-2.5 py-0.5 rounded"
              style={{ backgroundColor: colors.primaryContainer }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: 12, color: colors.onPrimaryContainer }}
              >
                Active
              </Text>
            </View>
          </View>

          {/* Joined Card */}
          <View
            className="flex-1 border rounded-lg p-3"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            }}
          >
            <Text
              className="font-bold uppercase mb-1.5"
              style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
            >
              Joined
            </Text>
            <Text
              className="font-medium"
              style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
            >
              Jan 15, 2020
            </Text>
          </View>
        </View>

        {/* ─── Personal Information ─── */}
        <View className="px-4 mb-4">
          <InfoCard
            title="Personal Information"
            editLabel="Edit"
            onEdit={() => {}}
            rows={[
              { label: 'Email', value: 'alexander.mercer@loomis.io' },
              { label: 'Phone', value: '+1 (555) 234-5678' },
              { label: 'Date of Birth', value: 'March 22, 1988' },
              { label: 'Gender', value: 'Male' },
              { label: 'Home Address', value: '142 Oakwood Lane, Springfield, IL 62704' },
            ]}
          />
        </View>

        {/* ─── Employment Details ─── */}
        <View className="px-4 mb-4">
          <BentoCard title="Employment Details" editLabel="Edit" onEdit={() => {}}>
            <LabelRow label="Department" value="Human Resources" />
            <LabelRow label="Branch" value="Corporate HQ — Springfield" />

            {/* Reporting Manager — custom row with avatar + chat icon */}
            <View className="flex-col mb-1">
              <Text
                className="font-bold uppercase mb-2"
                style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
              >
                Reporting Manager
              </Text>
              <View className="flex-row items-center gap-3">
                {/* Manager avatar */}
                <View
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: colors.secondaryContainer }}
                >
                  <Text
                    className="font-bold"
                    style={{ fontSize: 14, color: colors.onSecondaryContainer }}
                  >
                    RJ
                  </Text>
                </View>
                {/* Manager name */}
                <View className="flex-1">
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
                  >
                    Rachel Johnson
                  </Text>
                </View>
                {/* Chat icon */}
                <Pressable
                  onPress={() => {}}
                  className="active:opacity-70 p-2 rounded-full"
                  hitSlop={8}
                >
                  <MessageCircle size={20} color={colors.primary} />
                </Pressable>
              </View>
            </View>
          </BentoCard>
        </View>

        {/* ─── Documents ─── */}
        <View className="px-4 mb-4">
          <BentoCard title="Documents" editLabel="View All" onEdit={() => {}}>
            {/* ID Proof */}
            <View className="flex-row items-center gap-3 py-2.5">
              <View
                className="w-10 h-10 rounded items-center justify-center"
                style={{ backgroundColor: colors.surfaceVariant }}
              >
                <FileText size={20} color={colors.secondary} />
              </View>
              <View className="flex-1">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                >
                  ID Proof.pdf
                </Text>
                <Text
                  className="font-medium"
                  style={{ fontSize: 12, letterSpacing: 0.05, color: colors.secondary }}
                >
                  Uploaded Jan 15, 2020
                </Text>
              </View>
              <Pressable
                onPress={() => {}}
                className="active:opacity-70 p-2 rounded-full"
                hitSlop={8}
              >
                <Download size={18} color={colors.primary} />
              </Pressable>
            </View>

            {/* Separator */}
            <View
              className="h-px my-1"
              style={{ backgroundColor: colors.outlineVariant }}
            />

            {/* Joining Letter */}
            <View className="flex-row items-center gap-3 py-2.5">
              <View
                className="w-10 h-10 rounded items-center justify-center"
                style={{ backgroundColor: colors.surfaceVariant }}
              >
                <FileText size={20} color={colors.secondary} />
              </View>
              <View className="flex-1">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                >
                  Joining Letter.pdf
                </Text>
                <Text
                  className="font-medium"
                  style={{ fontSize: 12, letterSpacing: 0.05, color: colors.secondary }}
                >
                  Uploaded Jan 15, 2020
                </Text>
              </View>
              <Pressable
                onPress={() => {}}
                className="active:opacity-70 p-2 rounded-full"
                hitSlop={8}
              >
                <Download size={18} color={colors.primary} />
              </Pressable>
            </View>
          </BentoCard>
        </View>

        {/* ─── Edit Profile Button ─── */}
        <View className="px-4 mb-6">
          <Pressable
            onPress={() => {}}
            className="w-full py-3.5 rounded-lg items-center justify-center active:opacity-90"
            style={{ backgroundColor: colors.primary }}
          >
            <Text
              className="font-semibold"
              style={{ fontSize: 16, color: colors.onPrimary }}
            >
              Edit Profile
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom NavBar — Profile active */}
      <View className="absolute bottom-0 left-0 right-0 z-50">
        <BottomNavBar
          tabs={navTabs}
          activeTab="profile"
          onTabPress={() => {}}
        />
      </View>
    </View>
  );
}
