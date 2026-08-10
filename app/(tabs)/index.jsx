import React from 'react';
import { Text, View, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Avatar } from 'heroui-native';
import { useTheme } from '@/lib/theme-context';
import { PrecisionLight, PrecisionDark } from '@/constants/precision';
import { ScreenHeader } from '@/components/blocks/ScreenHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { QuickActionButton } from '@/components/blocks/QuickActionButton';
import { UpcomingEventCard } from '@/components/blocks/UpcomingEventCard';
import { AnnouncementCard } from '@/components/blocks/AnnouncementCard';
import { PayslipTable } from '@/components/blocks/PayslipTable';
import { ClockInOut } from '@/components/blocks/ClockInOut';
import { GlanceWidget } from '@/components/blocks/GlanceWidget';
import { Icon } from '@/components/ui/icon';

// Mock data
const MOCK_PAYSLIPS = [
  { month: 'October 2023', ref: 'PS-88291', status: 'Disbursed', amount: '$4,250.00' },
  { month: 'September 2023', ref: 'PS-87102', status: 'Disbursed', amount: '$4,250.00' },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning, Alex.';
  if (hour < 18) return 'Good afternoon, Alex.';
  return 'Good evening, Alex.';
}

export default function EmployeePortalDashboard() {
  const { isDark } = useTheme();
  const colors = isDark ? PrecisionDark : PrecisionLight;
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader variant="root" showNotificationDot />

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <View style={{ paddingHorizontal: 16, paddingVertical: 16, gap: 20 }}>
          {/* Greeting */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontSize: 26, lineHeight: 34, color: colors.textPrimary, letterSpacing: -0.4, fontWeight: '700' }}
              >
                {getGreeting()}
              </Text>
              <Text
                numberOfLines={1}
                style={{ fontSize: 14, lineHeight: 20, color: colors.textSecondary }}
              >
                Your workspace is up to date for today.
              </Text>
            </View>
            <Avatar size="md" color="default">
              <Avatar.Image source={undefined} />
              <Avatar.Fallback style={{ backgroundColor: colors.primaryContainer }}>
                <Text style={{ fontSize: 16, color: colors.onPrimaryContainer, fontWeight: '700' }}>A</Text>
              </Avatar.Fallback>
            </Avatar>
          </View>

          {/* Quick Actions (Bento Style) */}
          <View style={{ gap: 16 }}>
            <ClockInOut onPress={() => {}} />
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Pressable
                onPress={() => router.push('/leave-apply')}
                style={{ flex: 1 }}
              >
                <Card
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.surfaceBorder,
                    borderWidth: 1,
                    borderRadius: 12,
                    padding: 16,
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <Icon icon="material-community:palm-tree" size={24} color={colors.statusWarning} />
                  <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
                    Apply Leave
                  </Text>
                </Card>
              </Pressable>
              <Pressable
                onPress={() => router.push('/appraisal')}
                style={{ flex: 1 }}
              >
                <Card
                  style={{
                    backgroundColor: colors.surfaceContainerLowest,
                    borderColor: colors.surfaceBorder,
                    borderWidth: 1,
                    borderRadius: 12,
                    padding: 16,
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                >
                  <Icon icon="material-community:clipboard-check-outline" size={24} color={colors.statusInfo} />
                  <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
                    Appraisal
                  </Text>
                </Card>
              </Pressable>
            </View>
          </View>

          {/* At a Glance — Horizontal Scroll */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>
              At a Glance
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 16, paddingBottom: 4 }}
            >
              <GlanceWidget
                icon={<Icon icon="material-community:fire" size={16} color={colors.statusSuccess} />}
                label="Streak"
                value="12"
                unit="Days"
                bottomContent={
                  <View style={{ width: '100%', height: 4, borderRadius: 2, marginTop: 8, backgroundColor: colors.surfaceVariant }}>
                    <View style={{ height: '100%', borderRadius: 2, width: '75%', backgroundColor: colors.statusSuccess }} />
                  </View>
                }
              />
              <GlanceWidget
                icon={<Icon icon="material-community:calendar-check" size={16} color={colors.primary} />}
                label="PTO Left"
                value="8.5"
                unit="Days"
                bottomContent={
                  <Text style={{ marginTop: 8, fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>Resets Jan 1</Text>
                }
              />
              <GlanceWidget
                icon={<Icon icon="material-community:party-popper" size={16} color={colors.tertiaryContainer} />}
                label="Next Hol"
                value="Thanksgiving"
                iconColor={colors.tertiaryContainer}
                bottomContent={
                  <Text style={{ marginTop: 8, fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>Nov 23</Text>
                }
              />
            </ScrollView>
          </View>

          {/* Up Next */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>Up Next</Text>
            <Card
              style={{
                backgroundColor: colors.surfaceContainerLowest,
                borderColor: colors.surfaceBorder,
                borderWidth: 1,
                borderRadius: 12,
                padding: 16,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <View
                  style={{
                    borderRadius: 8,
                    padding: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(59, 130, 246, 0.10)',
                    minWidth: 64,
                  }}
                >
                  <Text style={{ fontSize: 11, letterSpacing: 0.08, color: colors.primary, fontWeight: '700', textTransform: 'uppercase' }}>OCT</Text>
                  <Text style={{ fontSize: 24, lineHeight: 32, color: colors.primary, fontWeight: '600' }}>27</Text>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>Q3 Performance Review</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon icon="material-community:clock-outline" size={14} color={colors.textSecondary} />
                    <Text style={{ fontSize: 12, lineHeight: 16, color: colors.textSecondary }}>10:00 AM - 11:00 AM</Text>
                  </View>
                </View>
                <Pressable hitSlop={8} style={{ padding: 8, borderRadius: 999 }}>
                  <Icon icon="material-community:chevron-right" size={20} color={colors.primary} />
                </Pressable>
              </View>
            </Card>
          </View>

          {/* Quick Stats Grid */}
          <View style={{ gap: 12 }}>
            <StatCard
              label="Leave Balance"
              value="15.5"
              subtitle="Days"
              icon={<Icon icon="material-community:calendar-month" size={22} color={colors.primary} />}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <StatCard
                  label="Next Pay Day"
                  icon={<Icon icon="material-community:wallet-outline" size={22} color={colors.statusSuccess} />}
                >
                  <View>
                    <Text style={{ fontSize: 26, lineHeight: 34, color: colors.textPrimary, fontWeight: '700' }}>Nov 30</Text>
                    <Text style={{ fontSize: 14, color: colors.statusInfo, fontWeight: '500' }}>In 12 days</Text>
                  </View>
                </StatCard>
              </View>
              <View style={{ flex: 1 }}>
                <StatCard
                  label="Attendance"
                  icon={<Icon icon="material-community:shield-check-outline" size={22} color={colors.tertiary} />}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Text style={{ fontSize: 26, lineHeight: 34, color: colors.textPrimary, fontWeight: '700' }}>98.2%</Text>
                    <View style={{ flex: 1, height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: colors.surfaceContainer }}>
                      <View style={{ height: '100%', borderRadius: 4, width: '98.2%', backgroundColor: colors.primaryContainer }} />
                    </View>
                  </View>
                </StatCard>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>Quick Actions</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <QuickActionButton
                  icon={<Icon icon="material-community:calendar-clock" size={24} color={colors.primary} />}
                  label={`Request\nLeave`}
                  onPress={() => router.push('/leave-apply')}
                />
              </View>
              <View style={{ flex: 1 }}>
                <QuickActionButton
                  icon={<Icon icon="material-community:file-document-outline" size={24} color={colors.primary} />}
                  label="Download Payslip"
                  onPress={() => router.push('/payroll')}
                />
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <QuickActionButton
                  icon={<Icon icon="material-community:monitor" size={24} color={colors.primary} />}
                  label="View My Assets"
                  onPress={() => router.push('/assets')}
                />
              </View>
              <View style={{ flex: 1 }}>
                <QuickActionButton
                  icon={<Icon icon="material-community:account-cog-outline" size={24} color={colors.primary} />}
                  label="Update Profile"
                  onPress={() => router.push('/employee-profile')}
                />
              </View>
            </View>
          </View>

          {/* Recent Payslips */}
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>Recent Payslips</Text>
              <Pressable onPress={() => router.push('/payroll')}>
                <Text style={{ fontSize: 14, color: colors.primary, fontWeight: '600' }}>View All</Text>
              </Pressable>
            </View>
            <PayslipTable data={MOCK_PAYSLIPS} onDownload={() => {}} />
          </View>

          {/* Upcoming Section */}
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textPrimary, fontWeight: '600' }}>Upcoming</Text>
            <View style={{ gap: 12 }}>
              <UpcomingEventCard
                accentColor="primary"
                label="Performance Review"
                date="Tomorrow"
                title="Q3 Review with Sarah Jenkins"
                detailIcon={<Icon icon="material-community:clock-outline" size={18} color={colors.textSecondary} />}
                detailText="10:30 AM - 11:30 AM"
                buttonLabel="Prepare Documents"
                onButtonPress={() => router.push('/appraisal')}
              />
              <UpcomingEventCard
                accentColor="tertiary"
                label="Public Holiday"
                date="Nov 23"
                title="Thanksgiving Break"
                detailIcon={<Icon icon="material-community:map-marker" size={18} color={colors.textSecondary} />}
                detailText="Regional Office Closed"
              />
              <UpcomingEventCard
                accentColor="secondary"
                label="Mandatory Training"
                date="Dec 05"
                title="Cybersecurity Compliance 2024"
                detailIcon={<Icon icon="material-community:laptop" size={18} color={colors.textSecondary} />}
                detailText="Online Self-Paced"
              />
            </View>
            <AnnouncementCard
              icon={<Icon icon="material-community:bullhorn-outline" size={24} color={colors.onPrimaryContainer} />}
              title="Announcement"
              body="Open enrollment for the 2024 Health Benefits plan starts on Monday. Review your options early!"
              linkLabel="Read Details"
              onLinkPress={() => {}}
            />
          </View>
        </View>
      </ScrollView>

      {/* FAB */}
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
