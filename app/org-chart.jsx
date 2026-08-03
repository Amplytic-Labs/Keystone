import React, { useState } from 'react';
import { View, ScrollView, Pressable, TextInput } from 'react-native';
import { Text } from '../components/ui/text';
import { useTheme } from '../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../constants/emerald';
import { hexToRgba } from '../lib/color-utils';
import { TopAppBar } from '../components/blocks/TopAppBar';
import { BottomNavBar } from '../components/blocks/BottomNavBar';
import {
  Search,
  ChevronRight,
  ChevronUp,
  Users,
  LayoutDashboard,
  Calendar,
  User,
} from 'lucide-react-native';

/**
 * Organizational Chart — Screen 9
 *
 * Structure:
 *   - TopAppBar (h-14)
 *   - Search input + Segmented Control ("People View" / "Department View")
 *   - Hierarchy Breadcrumbs
 *   - REPORTING TO card (Elena Rodriguez, COO)
 *   - Current User (YOU) card highlighted
 *   - DIRECT REPORTS cards (4 people)
 *   - "View All Reports (8)" dashed button
 *   - BottomNavBar (Profile active)
 */

const SEGMENTS = ['People View', 'Department View'];

const BREADCRUMBS = ['Loomis Corp', 'Operations', 'Alexander Mercer'];

const REPORTING_TO = {
  name: 'Elena Rodriguez',
  role: 'COO',
  initials: 'ER',
  online: true,
};

const CURRENT_USER = {
  name: 'Alexander Mercer',
  role: 'Head of Operations',
  initials: 'AM',
  directReports: 8,
};

const DIRECT_REPORTS = [
  { name: 'Sophie Lee', role: 'Ops Manager', initials: 'SL', directReports: 4 },
  { name: 'Rohan Gupta', role: 'Logistics Lead', initials: 'RG', directReports: 2 },
  { name: 'Amara El-Amin', role: 'Compliance Officer', initials: 'AE' },
  { name: 'Carlos Ortiz', role: 'Safety Coordinator', initials: 'CO' },
];

export default function OrgChart() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;

  const [activeSegment, setActiveSegment] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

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

  /** Avatar circle with optional online dot */
  const AvatarCircle = ({ initials, size = 40, fontSize = 14, online = false, bgColor, textColor }) => (
    <View className="relative">
      <View
        className="rounded-full items-center justify-center"
        style={{
          width: size,
          height: size,
          backgroundColor: bgColor || colors.secondaryContainer,
        }}
      >
        <Text
          className="font-bold"
          style={{ fontSize, color: textColor || colors.onSecondaryContainer }}
        >
          {initials}
        </Text>
      </View>
      {online && (
        <View
          className="absolute rounded-full"
          style={{
            bottom: 0,
            right: 0,
            width: 12,
            height: 12,
            backgroundColor: '#22c55e',
            borderWidth: 2,
            borderColor: colors.surfaceContainerLowest,
          }}
        />
      )}
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      {/* ── TopAppBar ── */}
      <TopAppBar
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
        showNotificationDot
      />

      {/* ── Main Scrollable Content ── */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-4 pt-4 gap-4">

          {/* ── Search Input ── */}
          <View
            className="flex-row items-center rounded-lg px-3 h-11"
            style={{
              backgroundColor: colors.surfaceContainerLow,
              borderWidth: 1,
              borderColor: colors.outlineVariant,
            }}
          >
            <Search size={18} color={colors.onSurfaceVariant} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search people or departments..."
              placeholderTextColor={colors.onSurfaceVariant}
              className="flex-1 ml-2"
              style={{
                fontSize: 14,
                color: colors.onSurface,
                paddingVertical: 0,
              }}
            />
          </View>

          {/* ── Segmented Control ── */}
          <View
            className="flex-row rounded-lg overflow-hidden"
            style={{ backgroundColor: colors.surfaceContainerLow }}
          >
            {SEGMENTS.map((seg, idx) => {
              const isActive = activeSegment === idx;
              return (
                <Pressable
                  key={seg}
                  onPress={() => setActiveSegment(idx)}
                  className="flex-1 py-2.5 items-center justify-center"
                  style={{
                    backgroundColor: isActive ? colors.primaryContainer : 'transparent',
                  }}
                >
                  <Text
                    className="font-semibold"
                    style={{
                      fontSize: 13,
                      color: isActive ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                    }}
                  >
                    {seg}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* ── Hierarchy Breadcrumbs ── */}
          <View className="flex-row items-center flex-wrap gap-0.5">
            {BREADCRUMBS.map((crumb, idx) => {
              const isLast = idx === BREADCRUMBS.length - 1;
              return (
                <View key={crumb} className="flex-row items-center">
                  {idx > 0 && (
                    <ChevronRight size={14} color={colors.onSurfaceVariant} style={{ marginHorizontal: 2 }} />
                  )}
                  <Pressable onPress={() => {}} className="active:opacity-70">
                    <Text
                      className={isLast ? 'font-semibold' : 'font-normal'}
                      style={{
                        fontSize: 13,
                        color: isLast ? colors.primary : colors.onSurfaceVariant,
                      }}
                    >
                      {crumb}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          {/* ── REPORTING TO Section ── */}
          <View className="gap-2">
            <Text
              className="font-bold uppercase"
              style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
            >
              Reporting To
            </Text>
            <View
              className="flex-row items-center rounded-lg p-3 gap-3"
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderWidth: 1,
                borderColor: colors.outlineVariant,
              }}
            >
              <AvatarCircle
                initials={REPORTING_TO.initials}
                online={REPORTING_TO.online}
              />
              <View className="flex-1">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 15, lineHeight: 20, color: colors.onSurface }}
                >
                  {REPORTING_TO.name}
                </Text>
                <Text
                  className="font-medium"
                  style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                >
                  {REPORTING_TO.role}
                </Text>
              </View>
              <Pressable
                onPress={() => {}}
                className="active:opacity-70 p-2 rounded-full"
                hitSlop={8}
              >
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 32,
                    height: 32,
                    backgroundColor: hexToRgba(colors.primary, 0.1),
                  }}
                >
                  <ChevronUp size={16} color={colors.primary} />
                </View>
              </Pressable>
            </View>
          </View>

          {/* ── Current User (YOU) Card ── */}
          <View className="relative">
            {/* YOU Badge */}
            <View
              className="absolute top-0 right-0 z-10 px-2 py-0.5 rounded"
              style={{ backgroundColor: colors.primary }}
            >
              <Text
                className="font-bold"
                style={{ fontSize: 10, color: colors.onPrimary, letterSpacing: 0.05 }}
              >
                YOU
              </Text>
            </View>
            <View
              className="rounded-lg p-4 gap-1.5"
              style={{
                backgroundColor: hexToRgba(colors.primaryContainer, 0.1),
                borderWidth: 2,
                borderColor: colors.primaryContainer,
              }}
            >
              <View className="flex-row items-center gap-3">
                <AvatarCircle
                  initials={CURRENT_USER.initials}
                  size={48}
                  fontSize={18}
                  bgColor={colors.primaryContainer}
                  textColor={colors.onPrimaryContainer}
                />
                <View className="flex-1">
                  <Text
                    className="font-bold"
                    style={{ fontSize: 17, lineHeight: 22, color: colors.onSurface }}
                  >
                    {CURRENT_USER.name}
                  </Text>
                  <Text
                    className="font-medium"
                    style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                  >
                    {CURRENT_USER.role}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center gap-1.5 mt-1">
                <Users size={14} color={colors.primary} />
                <Text
                  className="font-semibold"
                  style={{ fontSize: 13, color: colors.primary }}
                >
                  {CURRENT_USER.directReports} Direct Reports
                </Text>
              </View>
            </View>
          </View>

          {/* ── DIRECT REPORTS Section ── */}
          <View className="gap-2">
            <Text
              className="font-bold uppercase"
              style={{ fontSize: 11, letterSpacing: 0.08, color: colors.secondary }}
            >
              Direct Reports
            </Text>
            <View className="gap-2.5">
              {DIRECT_REPORTS.map((person) => (
                <View
                  key={person.name}
                  className="flex-row items-center rounded-lg p-3 gap-3"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderWidth: 1,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  <AvatarCircle initials={person.initials} />
                  <View className="flex-1">
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 15, lineHeight: 20, color: colors.onSurface }}
                    >
                      {person.name}
                    </Text>
                    <Text
                      className="font-medium"
                      style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                    >
                      {person.role}
                    </Text>
                  </View>
                  {person.directReports != null && (
                    <View
                      className="flex-row items-center gap-1 px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: hexToRgba(colors.primary, 0.1) }}
                    >
                      <Users size={12} color={colors.primary} />
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 11, color: colors.primary }}
                      >
                        {person.directReports}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* ── View All Reports Button ── */}
          <Pressable
            onPress={() => {}}
            className="flex-row items-center justify-center gap-2 py-3 rounded-lg active:opacity-80"
            style={{
              borderWidth: 1,
              borderColor: colors.outline,
              borderStyle: 'dashed',
              backgroundColor: 'transparent',
            }}
          >
            <Users size={16} color={colors.primary} />
            <Text
              className="font-semibold"
              style={{ fontSize: 14, color: colors.primary }}
            >
              View All Reports ({CURRENT_USER.directReports})
            </Text>
          </Pressable>

        </View>
      </ScrollView>

      {/* ── BottomNavBar ── */}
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
