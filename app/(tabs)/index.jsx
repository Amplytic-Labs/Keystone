import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '@/components/ui/text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/lib/theme-context';
import { EmeraldLight, EmeraldDark } from '@/constants/emerald';
import { TopAppBar } from '@/components/blocks/TopAppBar';
import { StatCard } from '@/components/blocks/StatCard';
import { QuickActionButton } from '@/components/blocks/QuickActionButton';
import { UpcomingEventCard } from '@/components/blocks/UpcomingEventCard';
import { AnnouncementCard } from '@/components/blocks/AnnouncementCard';
import { PayslipTable } from '@/components/blocks/PayslipTable';
import {
  CalendarDays,
  Wallet,
  ShieldCheck,
  CalendarClock,
  FileText,
  Monitor,
  UserCog,
  Clock,
  MapPin,
  Laptop,
  Megaphone,
  Plus,
} from 'lucide-react-native';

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
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* TopAppBar */}
      <TopAppBar
        showNotificationDot={true}
        onMenuPress={() => {}}
        onNotificationPress={() => {}}
      />

      {/* Main scrollable content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 24 }}
      >
        <View className="px-4 py-4 gap-6">
          {/* Welcome Header — overflow-safe */}
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-0.5">
              <Text
                className="font-bold"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{ fontSize: 28, lineHeight: 36, color: colors.onSurface, letterSpacing: -0.4 }}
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
              className="w-12 h-12 rounded-full items-center justify-center flex-shrink-0"
              style={{
                borderWidth: 2,
                borderColor: colors.primaryContainer,
              }}
            >
              <Text
                className="font-bold"
                style={{ fontSize: 18, color: colors.primary }}
              >
                A
              </Text>
            </View>
          </View>

          {/* Quick Stats Grid — 3-col on mobile: 1 full-width + 2 side-by-side */}
          <View className="gap-4">
            {/* Leave Balance — full width */}
            <StatCard
              label="Leave Balance"
              value="15.5"
              subtitle="Days"
              icon={<CalendarDays size={22} color={colors.primary} />}
            />

            {/* Next Pay Day + Attendance — 2-col */}
            <View className="gap-4 flex-row">
              <View className="flex-1">
                <StatCard
                  label="Next Pay Day"
                  icon={<Wallet size={22} color={colors.primaryContainer} />}
                >
                  <View>
                    <Text
                      className="font-bold"
                      style={{ fontSize: 28, lineHeight: 36, color: colors.onSurface }}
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
                  icon={<ShieldCheck size={22} color={colors.tertiary} />}
                >
                  <View className="flex-row items-center gap-3">
                    <Text
                      className="font-bold"
                      style={{ fontSize: 28, lineHeight: 36, color: colors.onSurface }}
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

          {/* Quick Actions — 2x2 grid with equal-sized cards */}
          <View className="gap-4">
            <Text
              className="font-semibold"
              style={{ fontSize: 16, lineHeight: 24, color: colors.onSurface }}
            >
              Quick Actions
            </Text>
            {/* Row 1 */}
            <View className="gap-4 flex-row">
              <View className="flex-1">
                <QuickActionButton
                  icon={<CalendarClock size={24} color={colors.primary} />}
                  label="Request Leave"
                  onPress={() => {}}
                />
              </View>
              <View className="flex-1">
                <QuickActionButton
                  icon={<FileText size={24} color={colors.primary} />}
                  label="Download Payslip"
                  onPress={() => {}}
                />
              </View>
            </View>
            {/* Row 2 */}
            <View className="gap-4 flex-row">
              <View className="flex-1">
                <QuickActionButton
                  icon={<Monitor size={24} color={colors.primary} />}
                  label="View My Assets"
                  onPress={() => {}}
                />
              </View>
              <View className="flex-1">
                <QuickActionButton
                  icon={<UserCog size={24} color={colors.primary} />}
                  label="Update Profile"
                  onPress={() => {}}
                />
              </View>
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
              <Pressable onPress={() => {}} className="active:opacity-70">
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
          <View className="gap-4">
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
                detailIcon={<Clock size={18} color={colors.onSurfaceVariant} />}
                detailText="10:30 AM - 11:30 AM"
                buttonLabel="Prepare Documents"
                onButtonPress={() => {}}
              />

              <UpcomingEventCard
                accentColor="tertiary"
                label="Public Holiday"
                date="Nov 23"
                title="Thanksgiving Break"
                detailIcon={<MapPin size={18} color={colors.onSurfaceVariant} />}
                detailText="Regional Office Closed"
              />

              <UpcomingEventCard
                accentColor="secondary"
                label="Mandatory Training"
                date="Dec 05"
                title="Cybersecurity Compliance 2024"
                detailIcon={<Laptop size={18} color={colors.onSurfaceVariant} />}
                detailText="Online Self-Paced"
              />
            </View>

            {/* Announcement Card */}
            <AnnouncementCard
              icon={<Megaphone size={24} color={colors.onPrimaryContainer} />}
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
          onPress={() => {}}
          className="w-14 h-14 rounded-full items-center justify-center active:opacity-80"
          style={{
            backgroundColor: colors.primaryContainer,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <Plus size={24} color={colors.onPrimaryContainer} />
        </Pressable>
      </View>
    </View>
  );
}
