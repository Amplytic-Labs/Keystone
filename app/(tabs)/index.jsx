import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '@/components/ui/text';
import { useRouter } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { TopAppBar } from '@/components/blocks/TopAppBar';
import { StatCard } from '@/components/blocks/StatCard';
import { QuickActionButton } from '@/components/blocks/QuickActionButton';
import { UpcomingEventCard } from '@/components/blocks/UpcomingEventCard';
import { AnnouncementCard } from '@/components/blocks/AnnouncementCard';
import { PayslipTable } from '@/components/blocks/PayslipTable';
import { Icon } from '@/components/ui/icon';

// Mock data
const MOCK_PAYSLIPS = [
  { month: 'October 2023', ref: 'PS-88291', status: 'Disbursed', amount: '$4,250.00' },
  { month: 'September 2023', ref: 'PS-87102', status: 'Disbursed', amount: '$4,250.00' },
];

// Time-based greeting (from stitch JS)
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning, Alex';
  if (hour < 18) return 'Good Afternoon, Alex';
  return 'Good Evening, Alex';
}

export default function EmployeePortalDashboard() {
  const { isDark } = useTheme();
  const colors = isDark ? EmeraldDark : EmeraldLight;
  const router = useRouter();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* TopAppBar — now has SafeAreaView built-in */}
      <TopAppBar
        showNotificationDot={true}
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
      />

      {/* Main scrollable content — no extra paddingTop since TopAppBar handles safe area */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-4 py-4 gap-5">
          {/* Welcome Header — overflow-safe */}
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-0.5">
              <Text
                className="font-bold"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontSize: 26, lineHeight: 34, color: colors.onSurface, letterSpacing: -0.4 }}
              >
                {getGreeting()}
              </Text>
              <Text
                numberOfLines={1}
                style={{ fontSize: 14, lineHeight: 20, color: colors.onSurfaceVariant }}
              >
                Your workspace is up to date for today.
              </Text>
            </View>
            {/* Mobile avatar — fixed size, never shrinks */}
            <View
              className="w-11 h-11 rounded-full items-center justify-center flex-shrink-0"
              style={{
                borderWidth: 2,
                borderColor: colors.primaryContainer,
              }}
            >
              <Text
                className="font-bold"
                style={{ fontSize: 16, color: colors.primary }}
              >
                A
              </Text>
            </View>
          </View>

          {/* Quick Stats Grid */}
          <View className="gap-3">
            {/* Leave Balance — full width */}
            <StatCard
              label="Leave Balance"
              value="15.5"
              subtitle="Days"
              icon={<Icon icon="material-community:calendar-month" size={22} color={colors.primary} />}
            />

            {/* Next Pay Day + Attendance — 2-col */}
            <View className="gap-3 flex-row">
              <View className="flex-1">
                <StatCard
                  label="Next Pay Day"
                  icon={<Icon icon="material-community:wallet-outline" size={22} color={colors.primaryContainer} />}
                >
                  <View>
                    <Text
                      className="font-bold"
                      style={{ fontSize: 26, lineHeight: 34, color: colors.onSurface }}
                    >
                      Nov 30
                    </Text>
                    <Text
                      className="font-medium"
                      style={{ fontSize: 14, color: colors.primary }}
                    >
                      In 12 days
                    </Text>
                  </View>
                </StatCard>
              </View>
              <View className="flex-1">
                <StatCard
                  label="Attendance"
                  icon={<Icon icon="material-community:shield-check-outline" size={22} color={colors.tertiary} />}
                >
                  <View className="flex-row items-center gap-3">
                    <Text
                      className="font-bold"
                      style={{ fontSize: 26, lineHeight: 34, color: colors.onSurface }}
                    >
                      98.2%
                    </Text>
                    <View className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.surfaceContainer }}>
                      <View
                        className="h-full rounded-full"
                        style={{ width: '98.2%', backgroundColor: colors.primaryContainer }}
                      />
                    </View>
                  </View>
                </StatCard>
              </View>
            </View>
          </View>

          {/* Quick Actions — 2x2 grid with navigation */}
          <View className="gap-3">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              Quick Actions
            </Text>
            {/* Row 1 */}
            <View className="gap-3 flex-row">
              <View className="flex-1">
                <QuickActionButton
                  icon={<Icon icon="material-community:calendar-clock" size={24} color={colors.primary} />}
                  label="Request Leave"
                  onPress={() => router.push('/(tabs)/leave/apply')}
                />
              </View>
              <View className="flex-1">
                <QuickActionButton
                  icon={<Icon icon="material-community:file-document-outline" size={24} color={colors.primary} />}
                  label="Download Payslip"
                  onPress={() => router.push('/(tabs)/payroll')}
                />
              </View>
            </View>
            {/* Row 2 */}
            <View className="gap-3 flex-row">
              <View className="flex-1">
                <QuickActionButton
                  icon={<Icon icon="material-community:monitor" size={24} color={colors.primary} />}
                  label="View My Assets"
                  onPress={() => router.push('/(tabs)/assets')}
                />
              </View>
              <View className="flex-1">
                <QuickActionButton
                  icon={<Icon icon="material-community:account-cog-outline" size={24} color={colors.primary} />}
                  label="Update Profile"
                  onPress={() => router.push('/(tabs)/profile')}
                />
              </View>
            </View>
          </View>

          {/* Navigation Shortcuts — access all screens */}
          <View className="gap-3">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              Navigate
            </Text>
            <View className="gap-2 flex-row flex-wrap">
              {[
                { label: 'Dashboard', route: '/(tabs)/dashboard' },
                { label: 'Leave Mgmt', route: '/(tabs)/leave' },
                { label: 'Apply Leave', route: '/(tabs)/leave/apply' },
                { label: 'Submitted', route: '/(tabs)/leave/submitted' },
                { label: 'Profile 2', route: '/(tabs)/employee/profile2' },
                { label: 'Appraisal', route: '/(tabs)/appraisal' },
                { label: 'Appr. History', route: '/(tabs)/appraisal/history' },
                { label: 'Payroll', route: '/(tabs)/payroll' },
                { label: 'Assets', route: '/(tabs)/assets' },
                { label: 'Org Chart', route: '/(tabs)/org-chart' },
                { label: 'Recruit', route: '/(tabs)/recruit' },
                { label: 'Profile', route: '/(tabs)/profile' },
              ].map((item) => (
                <Pressable
                  key={item.route}
                  onPress={() => router.push(item.route)}
                  className="px-3 py-2 rounded-lg active:opacity-70"
                  style={{ backgroundColor: colors.surfaceContainerHigh }}
                >
                  <Text
                    className="font-medium"
                    style={{ fontSize: 12, color: colors.onSurface }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Recent Payslips */}
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text
                className="font-semibold"
                style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
              >
                Recent Payslips
              </Text>
              <Pressable onPress={() => router.push('/(tabs)/payroll')} className="active:opacity-70">
                <Text
                  className="font-semibold"
                  style={{ fontSize: 14, color: colors.primary }}
                >
                  View All
                </Text>
              </Pressable>
            </View>
            <PayslipTable data={MOCK_PAYSLIPS} onDownload={() => {}} />
          </View>

          {/* Upcoming Section */}
          <View className="gap-3">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              Upcoming
            </Text>
            <View className="gap-3">
              <UpcomingEventCard
                accentColor="primary"
                label="Performance Review"
                date="Tomorrow"
                title="Q3 Review with Sarah Jenkins"
                detailIcon={<Icon icon="material-community:clock-outline" size={18} color={colors.onSurfaceVariant} />}
                detailText="10:30 AM - 11:30 AM"
                buttonLabel="Prepare Documents"
                onButtonPress={() => router.push('/(tabs)/appraisal')}
              />

              <UpcomingEventCard
                accentColor="tertiary"
                label="Public Holiday"
                date="Nov 23"
                title="Thanksgiving Break"
                detailIcon={<Icon icon="material-community:map-marker" size={18} color={colors.onSurfaceVariant} />}
                detailText="Regional Office Closed"
              />

              <UpcomingEventCard
                accentColor="secondary"
                label="Mandatory Training"
                date="Dec 05"
                title="Cybersecurity Compliance 2024"
                detailIcon={<Icon icon="material-community:laptop" size={18} color={colors.onSurfaceVariant} />}
                detailText="Online Self-Paced"
              />
            </View>

            {/* Announcement Card */}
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
      <View
        className="absolute right-5 bottom-6 z-40"
        style={{ elevation: 8 }}
      >
        <Pressable
          onPress={() => router.push('/(tabs)/leave/apply')}
          className="w-14 h-14 rounded-full items-center justify-center active:opacity-80"
          style={{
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
