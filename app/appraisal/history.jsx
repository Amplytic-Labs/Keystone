import React, { useState } from 'react';
import { View, ScrollView, Pressable, TextInput } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { hexToRgba } from '../../lib/color-utils';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  Search,
  Award,
  TrendingUp,
  BarChart3,
  CalendarCheck,
  FileText,
  LayoutDashboard,
  Calendar,
  Users,
  User,
  ChevronRight,
  Star,
  Archive,
} from 'lucide-react-native';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const MOST_RECENT = {
  title: '2023 Year-End Review',
  period: 'Jan 2023 - Dec 2023',
  status: 'CLOSED',
  rating: 4.2,
  maxRating: 5.0,
};

const PAST_CYCLES = [
  {
    title: '2023 Mid-Year Review',
    period: 'Jan 2023 - Jun 2023',
    status: 'ARCHIVED',
    rating: 3.8,
    maxRating: 5.0,
  },
  {
    title: '2022 Year-End Review',
    period: 'Jan 2022 - Dec 2022',
    status: 'ARCHIVED',
    rating: 4.5,
    maxRating: 5.0,
  },
  {
    title: '2021 Year-End Review',
    period: 'Jan 2021 - Dec 2021',
    status: 'ARCHIVED',
    rating: 4.0,
    maxRating: 5.0,
  },
];

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function AppraisalHistory() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const [searchQuery, setSearchQuery] = useState('');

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
      {/* TopAppBar */}
      <TopAppBar
        title="Appraisal History"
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

          {/* ── Search Input ── */}
          <View
            className="flex-row items-center border rounded-xl px-3 gap-2"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
              height: 44,
            }}
          >
            <Search size={18} color={colors.onSurfaceVariant} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search appraisal cycles..."
              placeholderTextColor={colors.onSurfaceVariant}
              style={{
                flex: 1,
                fontSize: 14,
                color: colors.onSurface,
                paddingVertical: 0,
              }}
            />
          </View>

          {/* ── MOST RECENT Section ── */}
          <View className="gap-3">
            <Text
              className="font-semibold uppercase"
              style={{ fontSize: 12, lineHeight: 16, color: colors.primary, letterSpacing: 1 }}
            >
              Most Recent
            </Text>

            {/* Featured card — border-2 border-primary */}
            <View
              className="border-2 rounded-xl p-4 gap-3"
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.primary,
              }}
            >
              {/* Top row: Award icon + title + CLOSED badge */}
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3 flex-1">
                  <View
                    className="items-center justify-center rounded-full"
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: hexToRgba(colors.primary, 0.12),
                    }}
                  >
                    <Award size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 16, lineHeight: 22, color: colors.onSurface }}
                    >
                      {MOST_RECENT.title}
                    </Text>
                    <Text
                      style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                    >
                      {MOST_RECENT.period}
                    </Text>
                  </View>
                </View>
                {/* CLOSED badge */}
                <View
                  className="rounded-full px-3 py-1"
                  style={{ backgroundColor: hexToRgba(colors.primary, 0.12) }}
                >
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 11, lineHeight: 14, color: colors.primary }}
                  >
                    {MOST_RECENT.status}
                  </Text>
                </View>
              </View>

              {/* Rating row */}
              <View className="flex-row items-center gap-2">
                <Star size={16} color={colors.primary} />
                <Text
                  className="font-bold"
                  style={{ fontSize: 18, lineHeight: 24, color: colors.onSurface }}
                >
                  {MOST_RECENT.rating}
                </Text>
                <Text
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
                >
                  / {MOST_RECENT.maxRating}
                </Text>
              </View>

              {/* View Report button */}
              <Pressable
                onPress={() => {}}
                className="flex-row items-center justify-center gap-2"
                style={{
                  backgroundColor: colors.primary,
                  borderRadius: 10,
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                }}
              >
                <FileText size={16} color={colors.onPrimary} />
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onPrimary }}
                >
                  View Report
                </Text>
                <ChevronRight size={16} color={colors.onPrimary} />
              </Pressable>
            </View>
          </View>

          {/* ── PAST CYCLES Section ── */}
          <View className="gap-3">
            <Text
              className="font-semibold uppercase"
              style={{ fontSize: 12, lineHeight: 16, color: colors.primary, letterSpacing: 1 }}
            >
              Past Cycles
            </Text>

            <View className="gap-3">
              {PAST_CYCLES.map((cycle) => (
                <View
                  key={cycle.title}
                  className="border rounded-xl p-4 gap-3"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  {/* Top row: Archive icon + title + ARCHIVED badge */}
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3 flex-1">
                      <View
                        className="items-center justify-center rounded-full"
                        style={{
                          width: 36,
                          height: 36,
                          backgroundColor: hexToRgba(colors.secondary, 0.12),
                        }}
                      >
                        <Archive size={18} color={colors.secondary} />
                      </View>
                      <View className="flex-1 gap-0.5">
                        <Text
                          className="font-semibold"
                          style={{ fontSize: 15, lineHeight: 20, color: colors.onSurface }}
                        >
                          {cycle.title}
                        </Text>
                        <Text
                          style={{ fontSize: 12, lineHeight: 16, color: colors.onSurfaceVariant }}
                        >
                          {cycle.period}
                        </Text>
                      </View>
                    </View>
                    {/* ARCHIVED badge */}
                    <View
                      className="rounded-full px-2.5 py-0.5"
                      style={{ backgroundColor: hexToRgba(colors.outline, 0.12) }}
                    >
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 10, lineHeight: 14, color: colors.onSurfaceVariant }}
                      >
                        {cycle.status}
                      </Text>
                    </View>
                  </View>

                  {/* Rating row */}
                  <View className="flex-row items-center gap-2">
                    <Star size={14} color={colors.onSurfaceVariant} />
                    <Text
                      className="font-semibold"
                      style={{ fontSize: 15, lineHeight: 20, color: colors.onSurface }}
                    >
                      {cycle.rating}
                    </Text>
                    <Text
                      style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                    >
                      / {cycle.maxRating}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* ── Stats Overview Section ── */}
          <View className="gap-3">
            <Text
              className="font-semibold uppercase"
              style={{ fontSize: 12, lineHeight: 16, color: colors.primary, letterSpacing: 1 }}
            >
              Stats Overview
            </Text>

            {/* 2-column grid */}
            <View className="flex-row gap-3">
              {/* Average Career Rating */}
              <View
                className="flex-1 border rounded-xl p-4 gap-2"
                style={{
                  backgroundColor: colors.surfaceContainerLowest,
                  borderColor: colors.outlineVariant,
                }}
              >
                <View
                  className="items-center justify-center rounded-full self-start"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: hexToRgba(colors.primary, 0.12),
                  }}
                >
                  <TrendingUp size={18} color={colors.primary} />
                </View>
                <Text
                  className="font-semibold"
                  style={{ fontSize: 10, lineHeight: 14, color: colors.onSurfaceVariant, letterSpacing: 0.5 }}
                >
                  AVERAGE CAREER RATING
                </Text>
                <Text
                  className="font-bold"
                  style={{ fontSize: 24, lineHeight: 32, color: colors.onSurface }}
                >
                  4.12
                </Text>
                <View className="flex-row items-center gap-1">
                  <TrendingUp size={12} color={colors.primary} />
                  <Text
                    className="font-semibold"
                    style={{ fontSize: 12, lineHeight: 16, color: colors.primary }}
                  >
                    ↑2%
                  </Text>
                </View>
              </View>

              {/* Total Reviews */}
              <View
                className="flex-1 border rounded-xl p-4 gap-2"
                style={{
                  backgroundColor: colors.surfaceContainerLowest,
                  borderColor: colors.outlineVariant,
                }}
              >
                <View
                  className="items-center justify-center rounded-full self-start"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: hexToRgba(colors.tertiary, 0.12),
                  }}
                >
                  <BarChart3 size={18} color={colors.tertiary} />
                </View>
                <Text
                  className="font-semibold"
                  style={{ fontSize: 10, lineHeight: 14, color: colors.onSurfaceVariant, letterSpacing: 0.5 }}
                >
                  Total Reviews
                </Text>
                <Text
                  className="font-bold"
                  style={{ fontSize: 24, lineHeight: 32, color: colors.onSurface }}
                >
                  8
                </Text>
              </View>
            </View>

            {/* Next Review — full width */}
            <View
              className="border rounded-xl p-4 gap-2 flex-row items-center"
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.outlineVariant,
              }}
            >
              <View
                className="items-center justify-center rounded-full"
                style={{
                  width: 36,
                  height: 36,
                  backgroundColor: hexToRgba(colors.secondary, 0.12),
                }}
              >
                <CalendarCheck size={18} color={colors.secondary} />
              </View>
              <View className="flex-1 gap-0.5">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 10, lineHeight: 14, color: colors.onSurfaceVariant, letterSpacing: 0.5 }}
                >
                  Next Review
                </Text>
                <Text
                  className="font-bold"
                  style={{ fontSize: 18, lineHeight: 24, color: colors.onSurface }}
                >
                  June '24
                </Text>
              </View>
              <ChevronRight size={18} color={colors.onSurfaceVariant} />
            </View>
          </View>

        </View>
      </ScrollView>

      {/* Bottom Nav */}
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
