import React from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { Card } from 'heroui-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Svg, Circle } from 'react-native-svg';
import { Icon } from '@/components/ui/icon';
import { StatusBadge, getStatusMap } from '@/components/blocks/StatusBadge';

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
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const router = useRouter();

  const statusMap = getStatusMap(colors);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="root" />

      {/* Main scrollable content */}
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16 }}>
          {/* Page Title */}
          <View style={{ gap: 4 }}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 32, lineHeight: 40, color: colors.textPrimary, letterSpacing: -0.4, fontWeight: '700' }}
            >
              Leave
            </Text>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
              Manage your time off balances and requests.
            </Text>
          </View>

          {/* ── Balances Section ── */}
          <View style={{ gap: 16 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
              Balances
            </Text>

            {/* 2-column grid for Casual & Sick Leave */}
            <View style={{ flexDirection: 'row', gap: 16 }}>
              {LEAVE_BALANCES.map((item) => {
                const remaining = item.total - item.used;
                return (
                  <Card
                    key={item.type}
                    style={{
                      flex: 1,
                      backgroundColor: colors.surfaceContainerLowest,
                      borderColor: colors.surfaceBorder,
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 16,
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    {/* SVG Ring Chart */}
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                      <Svg width={80} height={80}>
                        <Circle
                          cx={40}
                          cy={40}
                          r={32}
                          stroke={colors.outlineVariant}
                          strokeWidth={8}
                          fill="transparent"
                        />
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
                      <View
                        style={{
                          position: 'absolute',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 80,
                          height: 80,
                        }}
                      >
                        <Text style={{ fontSize: 18, color: colors.textPrimary, fontWeight: '700' }}>
                          {remaining}
                        </Text>
                        <Text style={{ fontSize: 10, color: colors.textSecondary }}>left</Text>
                      </View>
                    </View>

                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                      {item.type}
                    </Text>
                    <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                      {`${item.used} / ${item.total} ${item.unit}`}
                    </Text>
                  </Card>
                );
              })}
            </View>

            {/* Earned Leave — full-width card */}
            <Card
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.surfaceBorder,
                borderWidth: 1,
                borderRadius: 12,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colors.secondaryContainer,
                }}
              >
                <Icon icon="material-community:star" size={22} color={colors.onSecondaryContainer} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                  {EARNED_LEAVE.type}
                </Text>
                <Text style={{ fontSize: 20, lineHeight: 28, color: colors.primary, fontWeight: '700' }}>
                  {`${EARNED_LEAVE.balance} ${EARNED_LEAVE.unit}`}
                </Text>
              </View>
            </Card>
          </View>

          {/* ── My Applications Section ── */}
          <View style={{ gap: 16 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
              My Applications
            </Text>

            <View style={{ gap: 12 }}>
              {MY_APPLICATIONS.map((app) => (
                <Card
                  key={app.id}
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.surfaceBorder,
                    borderWidth: 1,
                    borderRadius: 12,
                    padding: 16,
                    gap: 12,
                  }}
                >
                  {/* Top row: type + status badge */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
                      {app.type}
                    </Text>
                    <StatusBadge status={app.status} statusMap={statusMap} />
                  </View>

                  {/* Request ID */}
                  <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                    {app.id}
                  </Text>

                  {/* Dates + Duration */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary }}>
                      {app.dates}
                    </Text>
                    <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
                      ({app.duration})
                    </Text>
                  </View>

                  {/* Reason */}
                  <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}>
                    {app.reason}
                  </Text>
                </Card>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FAB — bottom-right */}
      <View style={{ position: 'absolute', right: 20, bottom: 96, zIndex: 40, elevation: 8 }}>
        <Pressable
          onPress={() => router.push('/leave-apply')}
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.primaryContainer,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <Icon icon="material-community:plus" size={24} color={colors.onPrimaryContainer} />
        </Pressable>
      </View>
    </View>
  );
}
