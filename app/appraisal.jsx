import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { Card, Avatar, Button } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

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
      <Icon
        icon={filled ? 'material-community:star' : 'material-community:star-outline'}
        key={i}
        size={size}
        color={filled ? activeColor : inactiveColor}
      />
    );
  }
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>{stars}</View>;
}

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function PerformanceAppraisal() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="stack" title="Performance Appraisal" />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16 }}
      >
        {/* ── Appraisal Header ── */}
        <View style={{ gap: 8 }}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ fontSize: 28, lineHeight: 36, color: colors.textPrimary, letterSpacing: -0.4, fontWeight: '700' }}
          >
            {REVIEW_TITLE}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon icon="material-community:account-outline" size={16} color={colors.textSecondary} />
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
              Employee: {EMPLOYEE_NAME}
            </Text>
          </View>
          <View
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 4,
              backgroundColor: 'rgba(0, 74, 198, 0.10)',
              borderWidth: 1,
              borderColor: 'rgba(0, 74, 198, 0.20)',
            }}
          >
            <Text
              style={{
                fontSize: 11,
                lineHeight: 16,
                fontWeight: '700',
                letterSpacing: 0.08,
                color: colors.primary,
                textTransform: 'uppercase',
              }}
            >
              RATED
            </Text>
          </View>
        </View>

        {/* ── Overall Rating Card ── */}
        <Card
          style={{
            backgroundColor: colors.surfaceContainerLowest,
            borderColor: colors.surfaceBorder,
            borderWidth: 1,
            borderRadius: 12,
            padding: 20,
            gap: 12,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              lineHeight: 16,
              fontWeight: '700',
              letterSpacing: 0.1,
              color: colors.textSecondary,
              textTransform: 'uppercase',
            }}
          >
            FINAL RATING
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={{ fontSize: 40, lineHeight: 48, color: colors.textPrimary, fontWeight: '700' }}>
              {OVERALL_RATING}
            </Text>
            <Text style={{ fontSize: 20, lineHeight: 28, color: colors.textSecondary }}>
              / {MAX_RATING}
            </Text>
          </View>
          <StarRating
            rating={Math.round(OVERALL_RATING)}
            maxRating={5}
            size={20}
            inactiveColor={colors.outlineVariant}
          />
        </Card>

        {/* ── Goals Section ── */}
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon icon="material-community:clipboard-check-outline" size={20} color={colors.primary} />
            <Text style={{ fontSize: 18, lineHeight: 28, color: colors.textPrimary, fontWeight: '600' }}>
              Goals
            </Text>
          </View>

          <View style={{ gap: 12 }}>
            {GOALS.map((goal) => (
              <Card
                key={goal.id}
                style={{
                  backgroundColor: colors.surfaceContainerLowest,
                  borderColor: colors.surfaceBorder,
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 16,
                  gap: 12,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600', flex: 1 }}>
                    {goal.title}
                  </Text>
                  <View
                    style={{
                      borderRadius: 999,
                      paddingHorizontal: 10,
                      paddingVertical: 2,
                      backgroundColor: colors.primaryFixed,
                    }}
                  >
                    <Text style={{ fontSize: 11, lineHeight: 16, color: colors.onPrimaryFixed, fontWeight: '600' }}>
                      {goal.weight}%
                    </Text>
                  </View>
                </View>

                <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                  {goal.description}
                </Text>

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <StarRating
                    rating={Math.round(goal.rating)}
                    maxRating={5}
                    size={16}
                    inactiveColor={colors.outlineVariant}
                  />
                  <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '700' }}>
                    {goal.rating} / {goal.maxRating}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
        </View>

        {/* ── Weighted Calculation Card ── */}
        <Card
          style={{
            backgroundColor: 'rgba(0, 74, 198, 0.05)',
            borderColor: 'rgba(0, 74, 198, 0.20)',
            borderWidth: 1,
            borderRadius: 12,
            padding: 16,
            gap: 8,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              lineHeight: 16,
              fontWeight: '700',
              letterSpacing: 0.1,
              color: colors.primary,
              textTransform: 'uppercase',
            }}
          >
            Weighted Calculation
          </Text>
          {WEIGHTED_CALC.map((row, idx) => (
            <View key={idx} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
                {row.label}
              </Text>
              <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                = {row.value}
              </Text>
            </View>
          ))}
          <View style={{ width: '100%', height: 1, marginVertical: 4, backgroundColor: 'rgba(0, 74, 198, 0.20)' }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '700' }}>
              Total
            </Text>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.primary, fontWeight: '700' }}>
              = {TOTAL_WEIGHTED}
            </Text>
          </View>
        </Card>

        {/* ── Comments Section ── */}
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon icon="material-community:message-text-outline" size={20} color={colors.primary} />
            <Text style={{ fontSize: 18, lineHeight: 28, color: colors.textPrimary, fontWeight: '600' }}>
              Comments
            </Text>
          </View>

          <View style={{ gap: 12 }}>
            {COMMENTS.map((comment, idx) => (
              <Card
                key={idx}
                style={{
                  backgroundColor: colors.surfaceContainerLowest,
                  borderColor: colors.surfaceBorder,
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 16,
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Avatar size="sm" color="default">
                    <Avatar.Image source={undefined} />
                    <Avatar.Fallback style={{ backgroundColor: colors.secondaryContainer }}>
                      <Icon icon="material-community:account-outline" size={16} color={colors.onSecondaryContainer} />
                    </Avatar.Fallback>
                  </Avatar>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                      {comment.author}
                    </Text>
                    <Text style={{ fontSize: 11, lineHeight: 16, color: colors.textSecondary }}>
                      {comment.role}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                  {comment.text}
                </Text>
              </Card>
            ))}
          </View>
        </View>

        {/* ── Action Buttons ── */}
        <View style={{ gap: 12 }}>
          <Button variant="primary" size="lg" onPress={() => {}} style={{ borderRadius: 10, backgroundColor: colors.primaryContainer }}>
            <Button.Label style={{ fontSize: 14, fontWeight: '600', color: colors.onPrimaryContainer }}>
              Acknowledge Review
            </Button.Label>
          </Button>

          <Button variant="outline" size="lg" onPress={() => {}} style={{ borderRadius: 10, borderColor: colors.outline }}>
            <Icon icon="material-community:download" size={18} color={colors.textPrimary} />
            <Button.Label style={{ fontSize: 14, fontWeight: '600', color: colors.textPrimary }}>
              Download PDF Report
            </Button.Label>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
