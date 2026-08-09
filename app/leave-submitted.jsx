import React from 'react';
import { Text, View, ScrollView } from 'react-native';
import { Card, Button } from 'heroui-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

/**
 * Request Submitted — stack screen.
 * Success confirmation after submitting a leave request.
 *
 * Header: ScreenHeader variant="stack" title="Request Submitted".
 * Body: HeroUI Card for summary, HeroUI Button for actions.
 */

function SummaryRow({ icon, label, value }) {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, flex: 1 }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(0, 74, 198, 0.10)',
        }}
      >
        <Icon icon={icon} size={18} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>{label}</Text>
        <Text style={{ fontSize: 15, lineHeight: 22, color: colors.textPrimary, fontWeight: '600' }}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export default function RequestSubmitted() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="stack" title="Request Submitted" />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16 }}
      >
        {/* ── Success State ── */}
        <View style={{ alignItems: 'center', gap: 16, paddingTop: 16 }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(0, 74, 198, 0.10)',
            }}
          >
            <Icon icon="material-community:check-circle" size={40} color={colors.primary} />
          </View>

          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ fontSize: 28, lineHeight: 36, color: colors.textPrimary, letterSpacing: -0.4, fontWeight: '700', textAlign: 'center' }}
          >
            Request Submitted
          </Text>

          <Text
            style={{
              fontSize: 16,
              lineHeight: 24,
              color: colors.textSecondary,
              maxWidth: 320,
              textAlign: 'center',
            }}
          >
            Your leave request for 2.0 days (Oct 12 - Oct 13) has been sent to Sarah Jenkins for approval.
          </Text>
        </View>

        {/* ── Summary Card ── */}
        <Card
          style={{
            backgroundColor: colors.surfaceContainerLowest,
            borderColor: colors.surfaceBorder,
            borderWidth: 1,
            borderRadius: 12,
            padding: 20,
            gap: 16,
          }}
        >
          {/* Header: REQUEST SUMMARY + PENDING Badge */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text
              style={{
                fontSize: 14,
                lineHeight: 20,
                fontWeight: '600',
                color: colors.textSecondary,
                letterSpacing: 0.5,
              }}
            >
              REQUEST SUMMARY
            </Text>
            <View
              style={{
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 4,
                backgroundColor: 'rgba(245, 158, 11, 0.10)',
                borderWidth: 1,
                borderColor: 'rgba(245, 158, 11, 0.20)',
              }}
            >
              <Text style={{ fontSize: 12, lineHeight: 16, fontWeight: '600', color: colors.statusWarning }}>
                PENDING
              </Text>
            </View>
          </View>

          {/* Separator */}
          <View style={{ height: 1, backgroundColor: colors.outlineVariant }} />

          <SummaryRow icon="material-community:palm-tree" label="Leave Type" value="Annual Vacation" />
          <SummaryRow icon="material-community:calendar-month" label="Dates" value="Oct 12, 2023 - Oct 13, 2023" />
          <SummaryRow icon="material-community:message-text-outline" label="Reason" value="Family gathering and personal downtime." />
        </Card>

        {/* ── Action Buttons ── */}
        <View style={{ gap: 12 }}>
          <Button
            variant="primary"
            size="lg"
            onPress={() => router.push('/(tabs)/index')}
            style={{ borderRadius: 10, backgroundColor: colors.primary }}
          >
            <Button.Label style={{ fontSize: 16, fontWeight: '600', color: colors.onPrimary }}>
              Back to Dashboard
            </Button.Label>
          </Button>

          <Button
            variant="outline"
            size="lg"
            onPress={() => router.push('/(tabs)/leave')}
            style={{ borderRadius: 10, borderColor: colors.outline }}
          >
            <Button.Label style={{ fontSize: 16, fontWeight: '600', color: colors.primary }}>
              View My Requests
            </Button.Label>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
