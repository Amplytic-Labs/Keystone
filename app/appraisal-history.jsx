import React, { useState } from 'react';
import { View, ScrollView, TextInput, Text } from 'react-native';
import { Card, Button } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const MOST_RECENT = {
  title: '2023 Year-End Review',
  period: 'Jan 2023 - Dec 2023',
  status: 'CLOSED',
  rating: 4.2,
  maxRating: 5.0,
};

const PAST_CYCLES = [
  { title: '2023 Mid-Year Review', period: 'Jan 2023 - Jun 2023', status: 'ARCHIVED', rating: 3.8, maxRating: 5.0 },
  { title: '2022 Year-End Review', period: 'Jan 2022 - Dec 2022', status: 'ARCHIVED', rating: 4.5, maxRating: 5.0 },
  { title: '2021 Year-End Review', period: 'Jan 2021 - Dec 2021', status: 'ARCHIVED', rating: 4.0, maxRating: 5.0 },
];

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function AppraisalHistory() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="stack" title="Appraisal History" />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16 }}
      >
        {/* ── Search Input ── */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderRadius: 12,
            paddingHorizontal: 12,
            gap: 8,
            backgroundColor: colors.surfaceContainerLowest,
            borderColor: colors.surfaceBorder,
            height: 44,
          }}
        >
          <Icon icon="material-community:magnify" size={18} color={colors.onSurfaceVariant} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search appraisal cycles..."
            placeholderTextColor={colors.onSurfaceVariant}
            style={{ flex: 1, fontSize: 14, color: colors.textPrimary, paddingVertical: 0 }}
          />
        </View>

        {/* ── MOST RECENT Section ── */}
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontSize: 12,
              lineHeight: 16,
              fontWeight: '700',
              color: colors.primary,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            Most Recent
          </Text>

          {/* Featured card — border-2 border-primary */}
          <Card
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.primary,
              borderWidth: 2,
              borderRadius: 12,
              padding: 16,
              gap: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(0, 74, 198, 0.12)',
                  }}
                >
                  <Icon icon="material-community:award-outline" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: 16, lineHeight: 22, color: colors.textPrimary, fontWeight: '600' }}>
                    {MOST_RECENT.title}
                  </Text>
                  <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                    {MOST_RECENT.period}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  backgroundColor: 'rgba(0, 74, 198, 0.12)',
                }}
              >
                <Text style={{ fontSize: 11, lineHeight: 14, color: colors.primary, fontWeight: '600' }}>
                  {MOST_RECENT.status}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon icon="material-community:star" size={16} color={colors.primary} />
              <Text style={{ fontSize: 18, lineHeight: 24, color: colors.textPrimary, fontWeight: '700' }}>
                {MOST_RECENT.rating}
              </Text>
              <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
                / {MOST_RECENT.maxRating}
              </Text>
            </View>

            <Button variant="primary" onPress={() => {}} style={{ borderRadius: 10, backgroundColor: colors.primary }}>
              <Icon icon="material-community:file-document-outline" size={16} color={colors.onPrimary} />
              <Button.Label style={{ fontSize: 14, fontWeight: '600', color: colors.onPrimary }}>
                View Report
              </Button.Label>
              <Icon icon="material-community:chevron-right" size={16} color={colors.onPrimary} />
            </Button>
          </Card>
        </View>

        {/* ── PAST CYCLES Section ── */}
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontSize: 12,
              lineHeight: 16,
              fontWeight: '700',
              color: colors.primary,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            Past Cycles
          </Text>

          <View style={{ gap: 12 }}>
            {PAST_CYCLES.map((cycle) => (
              <Card
                key={cycle.title}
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
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(80, 95, 118, 0.12)',
                      }}
                    >
                      <Icon icon="material-community:archive-outline" size={18} color={colors.secondary} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontSize: 15, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                        {cycle.title}
                      </Text>
                      <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                        {cycle.period}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={{
                      borderRadius: 999,
                      paddingHorizontal: 10,
                      paddingVertical: 2,
                      backgroundColor: 'rgba(115, 118, 134, 0.12)',
                    }}
                  >
                    <Text style={{ fontSize: 10, lineHeight: 14, color: colors.onSurfaceVariant, fontWeight: '600' }}>
                      {cycle.status}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon icon="material-community:star" size={14} color={colors.onSurfaceVariant} />
                  <Text style={{ fontSize: 15, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                    {cycle.rating}
                  </Text>
                  <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
                    / {cycle.maxRating}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
        </View>

        {/* ── Stats Overview Section ── */}
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontSize: 12,
              lineHeight: 16,
              fontWeight: '700',
              color: colors.primary,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            Stats Overview
          </Text>

          <View style={{ flexDirection: 'row', gap: 12 }}>
            {/* Average Career Rating */}
            <Card
              style={{
                flex: 1,
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.surfaceBorder,
                borderWidth: 1,
                borderRadius: 12,
                padding: 16,
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  alignSelf: 'flex-start',
                  backgroundColor: 'rgba(0, 74, 198, 0.12)',
                }}
              >
                <Icon icon="material-community:trending-up" size={18} color={colors.primary} />
              </View>
              <Text
                style={{
                  fontSize: 10,
                  lineHeight: 14,
                  fontWeight: '600',
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                AVERAGE CAREER RATING
              </Text>
              <Text style={{ fontSize: 24, lineHeight: 32, color: colors.textPrimary, fontWeight: '700' }}>
                4.12
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon icon="material-community:trending-up" size={12} color={colors.primary} />
                <Text style={{ fontSize: 12, lineHeight: 16, color: colors.primary, fontWeight: '600' }}>
                  ↑2%
                </Text>
              </View>
            </Card>

            {/* Total Reviews */}
            <Card
              style={{
                flex: 1,
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.surfaceBorder,
                borderWidth: 1,
                borderRadius: 12,
                padding: 16,
                gap: 8,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  alignSelf: 'flex-start',
                  backgroundColor: 'rgba(148, 55, 0, 0.12)',
                }}
              >
                <Icon icon="material-community:chart-bar" size={18} color={colors.tertiary} />
              </View>
              <Text
                style={{
                  fontSize: 10,
                  lineHeight: 14,
                  fontWeight: '600',
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                Total Reviews
              </Text>
              <Text style={{ fontSize: 24, lineHeight: 32, color: colors.textPrimary, fontWeight: '700' }}>
                8
              </Text>
            </Card>
          </View>

          {/* Next Review — full width */}
          <Card
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
              borderWidth: 1,
              borderRadius: 12,
              padding: 16,
              gap: 8,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(80, 95, 118, 0.12)',
              }}
            >
              <Icon icon="material-community:calendar-check" size={18} color={colors.secondary} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                style={{
                  fontSize: 10,
                  lineHeight: 14,
                  fontWeight: '600',
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                Next Review
              </Text>
              <Text style={{ fontSize: 18, lineHeight: 24, color: colors.textPrimary, fontWeight: '700' }}>
                June '24
              </Text>
            </View>
            <Icon icon="material-community:chevron-right" size={18} color={colors.onSurfaceVariant} />
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}
