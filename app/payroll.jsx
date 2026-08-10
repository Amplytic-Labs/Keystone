import React from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { Card, Avatar, Button } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const EMPLOYEES = [
  { name: 'Sarah Jenkins', empId: 'EMP-0142', role: 'Senior Engineer', status: 'READY', gross: '$8,500', net: '$6,240', lop: 0 },
  { name: 'Michael Chang', empId: 'EMP-0188', role: 'Product Manager', status: 'REVIEW', gross: '$9,200', net: '$6,520', lop: 2 },
  { name: 'Emily Rodriguez', empId: 'EMP-0210', role: 'UI Designer', status: 'READY', gross: '$7,100', net: '$5,310', lop: 0 },
];

const STATUS_TONES = {
  READY: { bg: 'rgba(16,185,129,0.10)', text: '#10B981' },
  REVIEW: { bg: 'rgba(245,158,11,0.10)', text: '#F59E0B' },
  default: { bg: 'rgba(115,118,134,0.10)', text: '#737686' },
};

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function PayrollRun() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="stack" title="Payroll Run" />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16, gap: 16, paddingBottom: 100 }}
      >
        {/* Page Title */}
        <View style={{ gap: 4 }}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ fontSize: 32, lineHeight: 40, color: colors.textPrimary, letterSpacing: -0.4, fontWeight: '700' }}
          >
            Payroll Run
          </Text>
          <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
            Process and manage employee payroll.
          </Text>
        </View>

        {/* ── Period Selector ── */}
        <Pressable onPress={() => {}}>
          <Card
            style={{
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.surfaceBorder,
              borderWidth: 1,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ gap: 2 }}>
              <Text
                style={{
                  fontSize: 11,
                  lineHeight: 16,
                  fontWeight: '700',
                  color: colors.textSecondary,
                  letterSpacing: 0.5,
                }}
              >
                PAYROLL CYCLE
              </Text>
              <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
                October 2023
              </Text>
            </View>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 74, 198, 0.10)',
              }}
            >
              <Icon icon="material-community:calendar" size={18} color={colors.primary} />
            </View>
          </Card>
        </Pressable>

        {/* ── Summary Card ── */}
        <Card
          style={{
            backgroundColor: colors.surfaceContainerLowest,
            borderColor: colors.surfaceBorder,
            borderWidth: 1,
            borderRadius: 12,
            padding: 16,
            gap: 16,
          }}
        >
          {/* Total Payable */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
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
                <Icon icon="material-community:currency-usd" size={20} color={colors.primary} />
              </View>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 11, lineHeight: 16, color: colors.textSecondary, letterSpacing: 0.5, fontWeight: '600' }}>
                  TOTAL PAYABLE
                </Text>
                <Text style={{ fontSize: 20, lineHeight: 28, color: colors.textPrimary, fontWeight: '700' }}>
                  $154,200.00
                </Text>
              </View>
            </View>
          </View>

          {/* Active Employees + Pending Runs */}
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon icon="material-community:account-group-outline" size={16} color={colors.primary} />
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 11, lineHeight: 14, color: colors.textSecondary, letterSpacing: 0.3, fontWeight: '600' }}>
                  ACTIVE EMPLOYEES
                </Text>
                <Text style={{ fontSize: 16, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                  42
                </Text>
              </View>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon icon="material-community:clock-outline" size={16} color={colors.statusWarning} />
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 11, lineHeight: 14, color: colors.textSecondary, letterSpacing: 0.3, fontWeight: '600' }}>
                  Pending Runs
                </Text>
                <Text style={{ fontSize: 16, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                  3
                </Text>
              </View>
            </View>
          </View>

          {/* Branch */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon icon="material-community:map-marker" size={14} color={colors.textSecondary} />
            <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary }}>
              San Francisco Branch
            </Text>
          </View>
        </Card>

        {/* ── Draft Payroll Section ── */}
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
              Draft Payroll
            </Text>
            <Pressable
              onPress={() => {}}
              hitSlop={8}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 6,
                backgroundColor: 'rgba(0, 74, 198, 0.08)',
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Icon icon="material-community:filter-outline" size={14} color={colors.primary} />
              <Text style={{ fontSize: 12, lineHeight: 16, color: colors.primary, fontWeight: '600' }}>
                Filter
              </Text>
            </Pressable>
          </View>

          <View style={{ gap: 12 }}>
            {EMPLOYEES.map((emp) => {
              const tone = STATUS_TONES[emp.status] || STATUS_TONES.default;
              return (
                <Card
                  key={emp.empId}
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
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Avatar size="sm" color="default">
                        <Avatar.Image source={undefined} />
                        <Avatar.Fallback style={{ backgroundColor: 'rgba(0, 74, 198, 0.10)' }}>
                          <Text style={{ fontSize: 16, color: colors.primary, fontWeight: '600' }}>
                            {emp.name.charAt(0)}
                          </Text>
                        </Avatar.Fallback>
                      </Avatar>
                      <View style={{ gap: 2 }}>
                        <Text style={{ fontSize: 15, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                          {emp.name}
                        </Text>
                        <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, letterSpacing: 0.05, fontWeight: '500' }}>
                          {emp.empId} · {emp.role}
                        </Text>
                      </View>
                    </View>
                    <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: tone.bg }}>
                      <Text style={{ fontSize: 11, lineHeight: 16, color: tone.text, fontWeight: '600', letterSpacing: 0.3 }}>
                        {emp.status}
                      </Text>
                    </View>
                  </View>

                  {/* Pay details row */}
                  <View
                    style={{
                      borderRadius: 8,
                      padding: 12,
                      gap: 8,
                      backgroundColor: 'rgba(15, 23, 42, 0.03)',
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>Gross Pay</Text>
                      <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textPrimary, fontWeight: '600' }}>
                        {emp.gross}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>Net Pay</Text>
                      <Text style={{ fontSize: 13, lineHeight: 18, color: colors.primary, fontWeight: '700' }}>
                        {emp.net}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>LOP Days</Text>
                      <Text
                        style={{
                          fontSize: 13,
                          lineHeight: 18,
                          color: emp.lop > 0 ? colors.statusWarning : colors.textPrimary,
                          fontWeight: '600',
                        }}
                      >
                        {emp.lop}
                      </Text>
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Fixed "Run Payroll" button at bottom */}
      <View
        style={{
          position: 'absolute',
          bottom: 16,
          left: 0,
          right: 0,
          zIndex: 40,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 12,
          backgroundColor: colors.surface + 'F2',
        }}
      >
        <Button
          variant="primary"
          size="lg"
          onPress={() => {}}
          style={{ borderRadius: 10, backgroundColor: colors.primaryContainer }}
        >
          <Icon icon="material-community:wallet-outline" size={18} color={colors.onPrimaryContainer} />
          <Button.Label style={{ fontSize: 16, fontWeight: '700', color: colors.onPrimaryContainer, letterSpacing: 0.3 }}>
            Run Payroll
          </Button.Label>
        </Button>
      </View>
    </View>
  );
}
