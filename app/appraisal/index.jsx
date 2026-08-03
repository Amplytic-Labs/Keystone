import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/ui/text';
import { useTheme } from '../../lib/theme-context';
import { EmeraldLight, EmeraldDark } from '../../constants/emerald';
import { hexToRgba } from '../../lib/color-utils';
import { TopAppBar } from '../../components/blocks/TopAppBar';
import { BottomNavBar } from '../../components/blocks/BottomNavBar';
import {
  Star,
  ClipboardCheck,
  Download,
  MessageSquare,
  User,
  LayoutDashboard,
  Calendar,
  Users,
} from 'lucide-react-native';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const REVIEW_TITLE = '2023 Year-End Review';
const EMPLOYEE_NAME = 'Alexander Mercer';
const OVERALL_RATING = 4.2;
const MAX_RATING = 5.0;

const GOALS = [
  {
    id: 'g1',
    title: 'Q4 Revenue Target',
    weight: 40,
    rating: 4.5,
    maxRating: 5.0,
    description:
      'Achieve $2.4M in Q4 revenue through new enterprise partnerships and upselling existing accounts.',
  },
  {
    id: 'g2',
    title: 'Internal Process Audit',
    weight: 30,
    rating: 4.0,
    maxRating: 5.0,
    description:
      'Complete end-to-end audit of procurement and onboarding workflows, delivering a compliant SOP.',
  },
  {
    id: 'g3',
    title: 'Team Mentorship',
    weight: 30,
    rating: 3.5,
    maxRating: 5.0,
    description:
      'Mentor 3 junior analysts through certification programs and lead bi-weekly knowledge-sharing sessions.',
  },
];

const WEIGHTED_CALC = GOALS.map((g) => ({
  label: `${g.weight}% × ${g.rating}`,
  value: ((g.weight / 100) * g.rating).toFixed(2),
}));
const TOTAL_WEIGHTED = GOALS.reduce(
  (sum, g) => sum + (g.weight / 100) * g.rating,
  0
).toFixed(2);

const COMMENTS = [
  {
    author: 'Sarah Jenkins',
    role: 'Manager',
    text: 'Alexander has shown exceptional drive this quarter. Revenue targets were met ahead of schedule, and the process audit uncovered critical gaps that we have now addressed. I would like to see more initiative in the mentorship programme — scheduling regular sessions and tracking mentee progress would elevate this goal next cycle.',
  },
  {
    author: 'Alexander Mercer',
    role: 'Employee',
    text: 'I appreciate the feedback. The revenue and audit goals were challenging but rewarding. For mentorship, I acknowledge the inconsistency — I will commit to a structured cadence and share progress dashboards going forward.',
  },
];

// ─── Star Rating Helper ──────────────────────────────────────────────────────
function StarRating({ rating, maxRating, size = 18, activeColor = '#eab308', inactiveColor }) {
  const stars = [];
  for (let i = 1; i <= maxRating; i++) {
    const filled = i <= Math.floor(rating);
    stars.push(
      <Star
        key={i}
        size={size}
        color={filled ? activeColor : inactiveColor}
        fill={filled ? activeColor : 'transparent'}
      />
    );
  }
  return <View className="flex-row items-center gap-0.5">{stars}</View>;
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function PerformanceAppraisal() {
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

          {/* ── Appraisal Header ── */}
          <View className="gap-2">
            <Text
              className="font-bold"
              style={{ fontSize: 28, lineHeight: 36, color: colors.onSurface, letterSpacing: -0.4 }}
            >
              {REVIEW_TITLE}
            </Text>
            <View className="flex-row items-center gap-2">
              <User size={16} color={colors.onSurfaceVariant} />
              <Text style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}>
                Employee: {EMPLOYEE_NAME}
              </Text>
            </View>
            {/* RATED Badge */}
            <View
              className="self-start flex-row items-center rounded-full px-3 py-1"
              style={{
                backgroundColor: hexToRgba(colors.primary, 0.1),
                borderWidth: 1,
                borderColor: hexToRgba(colors.primary, 0.2),
              }}
            >
              <Text
                className="font-semibold uppercase"
                style={{ fontSize: 11, letterSpacing: 0.08, color: colors.primary }}
              >
                RATED
              </Text>
            </View>
          </View>

          {/* ── Overall Rating Card ── */}
          <View
            className="border rounded-xl p-5 gap-3"
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            }}
          >
            <Text
              className="font-semibold uppercase"
              style={{ fontSize: 11, letterSpacing: 0.1, color: colors.onSurfaceVariant }}
            >
              FINAL RATING
            </Text>
            <View className="flex-row items-baseline gap-2">
              <Text
                className="font-bold"
                style={{ fontSize: 40, lineHeight: 48, color: colors.onSurface }}
              >
                {OVERALL_RATING}
              </Text>
              <Text
                style={{ fontSize: 20, lineHeight: 28, color: colors.onSurfaceVariant }}
              >
                / {MAX_RATING}
              </Text>
            </View>
            <StarRating
              rating={Math.round(OVERALL_RATING)}
              maxRating={5}
              size={20}
              inactiveColor={colors.outlineVariant}
            />
          </View>

          {/* ── Goals Section ── */}
          <View className="gap-4">
            <View className="flex-row items-center gap-2">
              <ClipboardCheck size={20} color={colors.primary} />
              <Text
                className="font-semibold"
                style={{ fontSize: 18, lineHeight: 28, color: colors.onSurface }}
              >
                Goals
              </Text>
            </View>

            <View className="gap-3">
              {GOALS.map((goal) => (
                <View
                  key={goal.id}
                  className="border rounded-xl p-4 gap-3"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  {/* Title + Weight Badge */}
                  <View className="flex-row items-center justify-between">
                    <Text
                      className="font-semibold flex-1"
                      style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
                    >
                      {goal.title}
                    </Text>
                    <View
                      className="rounded-full px-2.5 py-0.5"
                      style={{ backgroundColor: colors.primaryFixed }}
                    >
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 11, lineHeight: 16, color: colors.onPrimaryFixed }}
                      >
                        {goal.weight}%
                      </Text>
                    </View>
                  </View>

                  {/* Description */}
                  <Text
                    style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                  >
                    {goal.description}
                  </Text>

                  {/* Rating Row */}
                  <View className="flex-row items-center justify-between">
                    <StarRating
                      rating={Math.round(goal.rating)}
                      maxRating={5}
                      size={16}
                      inactiveColor={colors.outlineVariant}
                    />
                    <Text
                      className="font-bold"
                      style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                    >
                      {goal.rating} / {goal.maxRating}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* ── Weighted Calculation Card ── */}
          <View
            className="border rounded-xl p-4 gap-2"
            style={{
              backgroundColor: hexToRgba(colors.primary, 0.05),
              borderColor: hexToRgba(colors.primary, 0.2),
            }}
          >
            <Text
              className="font-semibold uppercase"
              style={{ fontSize: 11, letterSpacing: 0.1, color: colors.primary }}
            >
              Weighted Calculation
            </Text>
            {WEIGHTED_CALC.map((row, idx) => (
              <View key={idx} className="flex-row justify-between">
                <Text
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
                >
                  {row.label}
                </Text>
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                >
                  = {row.value}
                </Text>
              </View>
            ))}
            {/* Divider */}
            <View
              className="w-full h-px my-1"
              style={{ backgroundColor: hexToRgba(colors.primary, 0.2) }}
            />
            <View className="flex-row justify-between">
              <Text
                className="font-bold"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
              >
                Total
              </Text>
              <Text
                className="font-bold"
                style={{ fontSize: 14, lineHeight: 20, color: colors.primary }}
              >
                = {TOTAL_WEIGHTED}
              </Text>
            </View>
          </View>

          {/* ── Comments Section ── */}
          <View className="gap-4">
            <View className="flex-row items-center gap-2">
              <MessageSquare size={20} color={colors.primary} />
              <Text
                className="font-semibold"
                style={{ fontSize: 18, lineHeight: 28, color: colors.onSurface }}
              >
                Comments
              </Text>
            </View>

            <View className="gap-3">
              {COMMENTS.map((comment, idx) => (
                <View
                  key={idx}
                  className="border rounded-xl p-4 gap-2"
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.outlineVariant,
                  }}
                >
                  {/* Author Row */}
                  <View className="flex-row items-center gap-2">
                    <View
                      className="items-center justify-center rounded-full"
                      style={{
                        width: 32,
                        height: 32,
                        backgroundColor: colors.secondaryContainer,
                      }}
                    >
                      <User size={16} color={colors.onSecondaryContainer} />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="font-semibold"
                        style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
                      >
                        {comment.author}
                      </Text>
                      <Text
                        style={{ fontSize: 11, lineHeight: 16, color: colors.onSurfaceVariant }}
                      >
                        {comment.role}
                      </Text>
                    </View>
                  </View>
                  {/* Comment Text */}
                  <Text
                    style={{ fontSize: 13, lineHeight: 18, color: colors.onSurfaceVariant }}
                  >
                    {comment.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Action Buttons ── */}
          <View className="gap-3">
            {/* Acknowledge Review */}
            <Pressable
              onPress={() => {}}
              className="rounded-xl py-3.5 items-center justify-center active:opacity-80"
              style={{ backgroundColor: colors.primaryContainer }}
            >
              <Text
                className="font-semibold"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onPrimaryContainer }}
              >
                Acknowledge Review
              </Text>
            </Pressable>

            {/* Download PDF Report */}
            <Pressable
              onPress={() => {}}
              className="rounded-xl py-3.5 flex-row items-center justify-center gap-2 active:opacity-80"
              style={{
                backgroundColor: 'transparent',
                borderWidth: 1,
                borderColor: colors.outline,
              }}
            >
              <Download size={18} color={colors.onSurface} />
              <Text
                className="font-semibold"
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurface }}
              >
                Download PDF Report
              </Text>
            </Pressable>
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
