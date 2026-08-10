import React, { useState } from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { Card, Switch, TextField, Button } from 'heroui-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { Icon } from '@/components/ui/icon';

/**
 * Apply for Leave — stack screen.
 *
 * Header: ScreenHeader variant="stack" with title "Request Leave".
 * Body: Available Balance + Leave Details card (HeroUI Card).
 * Submit: HeroUI Button variant="primary" → router.push('/leave-submitted')
 */

const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave'];

const BALANCE_DATA = [
  { type: 'Casual', balance: '05' },
  { type: 'Sick', balance: '08' },
  { type: 'Earned', balance: '12' },
];

export default function ApplyForLeave() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const router = useRouter();

  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [halfDay, setHalfDay] = useState(false);
  const [reason, setReason] = useState('');

  const requestedDuration = halfDay ? '0.5' : '0.0';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="stack" title="Request Leave" />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 20, gap: 20 }}
      >
        {/* ── Available Balance Section ── */}
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
              Available Balance
            </Text>
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: colors.primaryContainer,
              }}
            >
              <Text style={{ fontSize: 12, lineHeight: 16, color: colors.onPrimaryContainer, fontWeight: '500' }}>
                FY 2024-25
              </Text>
            </View>
          </View>

          {/* 3-column balance grid */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {BALANCE_DATA.map((item) => (
              <Card
                key={item.type}
                style={{
                  flex: 1,
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary, fontWeight: '500' }}>
                  {item.type}
                </Text>
                <Text style={{ fontSize: 28, lineHeight: 36, color: colors.primary, fontWeight: '700' }}>
                  {item.balance}
                </Text>
              </Card>
            ))}
          </View>
        </View>

        {/* ── Leave Form Card ── */}
        <Card
          style={{
            backgroundColor: colors.surfaceContainerLowest,
            borderColor: colors.surfaceBorder,
            borderWidth: 1,
            borderRadius: 12,
            padding: 20,
            gap: 20,
          }}
        >
          <Text style={{ fontSize: 18, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
            Leave Details
          </Text>

          {/* ── Leave Type Dropdown ── */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary, fontWeight: '500' }}>
              Leave Type
            </Text>
            <Pressable
              onPress={() => setDropdownOpen(!dropdownOpen)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderRadius: 8,
                paddingHorizontal: 12,
                height: 44,
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
                borderWidth: 1,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={{ fontSize: 16, lineHeight: 22, color: colors.textPrimary }}>
                {leaveType}
              </Text>
              <Icon
                icon={dropdownOpen ? 'material-community:chevron-up' : 'material-community:chevron-down'}
                size={18}
                color={colors.onSurfaceVariant}
              />
            </Pressable>

            {dropdownOpen && (
              <View
                style={{
                  borderRadius: 8,
                  overflow: 'hidden',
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
                      style={({ pressed }) => ({
                        paddingHorizontal: 12,
                        paddingVertical: 12,
                        borderBottomWidth: idx < LEAVE_TYPES.length - 1 ? 1 : 0,
                        borderBottomColor: colors.outlineVariant,
                        backgroundColor: isSelected
                          ? 'rgba(0, 74, 198, 0.08)'
                          : pressed
                          ? colors.surfaceContainerLow
                          : 'transparent',
                      })}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          lineHeight: 22,
                          fontWeight: isSelected ? '600' : '400',
                          color: isSelected ? colors.primary : colors.textPrimary,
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
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary, fontWeight: '500' }}>
              Start Date
            </Text>
            <Pressable
              onPress={() => {}}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                borderRadius: 8,
                paddingHorizontal: 12,
                height: 44,
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
                borderWidth: 1,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Icon icon="material-community:calendar-month" size={18} color={colors.onSurfaceVariant} />
              <Text
                style={{
                  fontSize: 16,
                  lineHeight: 22,
                  color: startDate ? colors.textPrimary : colors.onSurfaceVariant,
                  flex: 1,
                }}
              >
                {startDate || 'Select start date'}
              </Text>
            </Pressable>
          </View>

          {/* ── End Date ── */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary, fontWeight: '500' }}>
              End Date
            </Text>
            <Pressable
              onPress={() => {}}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                borderRadius: 8,
                paddingHorizontal: 12,
                height: 44,
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
                borderWidth: 1,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Icon icon="material-community:calendar-month" size={18} color={colors.onSurfaceVariant} />
              <Text
                style={{
                  fontSize: 16,
                  lineHeight: 22,
                  color: endDate ? colors.textPrimary : colors.onSurfaceVariant,
                  flex: 1,
                }}
              >
                {endDate || 'Select end date'}
              </Text>
            </Pressable>
          </View>

          {/* ── Half Day Toggle ── */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 12,
              borderRadius: 8,
              padding: 12,
              backgroundColor: 'rgba(0, 74, 198, 0.06)',
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '600' }}>
                Half Day
              </Text>
              <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
                Apply for half-day leave only
              </Text>
            </View>
            <Switch isSelected={halfDay} onValueChange={setHalfDay} />
          </View>

          {/* ── Reason ── */}
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary, fontWeight: '500' }}>
              Reason
            </Text>
            <TextField
              multiline
              numberOfLines={4}
              placeholder="Enter reason for leave"
              value={reason}
              onChangeText={setReason}
              style={{
                color: colors.textPrimary,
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
            style={{
              borderRadius: 8,
              padding: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: colors.surfaceContainerLow,
            }}
          >
            <Text style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary, fontWeight: '500' }}>
              Requested Duration
            </Text>
            <Text style={{ fontSize: 16, lineHeight: 22, color: colors.primary, fontWeight: '700' }}>
              {requestedDuration} Days
            </Text>
          </View>
          <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>
            {'Duration is auto-calculated based on start & end dates (excl. weekends & holidays).'}
          </Text>

          {/* ── Submit Button (HeroUI) ── */}
          <Button
            variant="primary"
            size="lg"
            onPress={() => router.push('/leave-submitted')}
            style={{ borderRadius: 10, backgroundColor: colors.primaryContainer }}
          >
            <Button.Label style={{ fontSize: 16, fontWeight: '600', color: colors.onPrimaryContainer }}>
              Submit Request
            </Button.Label>
          </Button>
        </Card>

        {/* ── Informational Footer ── */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 8,
            borderRadius: 8,
            padding: 12,
            backgroundColor: 'rgba(80, 95, 118, 0.08)',
          }}
        >
          <Icon icon="material-community:information-outline" size={18} color={colors.secondary} />
          <Text style={{ fontSize: 13, lineHeight: 18, color: colors.textSecondary, flex: 1 }}>
            Leave requests are subject to manager approval. Please refer to the company leave policy for detailed rules on carry-forward and encashment.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
