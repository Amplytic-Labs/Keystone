import React, { useMemo, useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  Header,
  StatsGrid,
  LeaveRequestsCard,
  NewHireOnboardingCard,
  SalaryChangesCard,
  ExpiringDocumentsCard,
  ScheduleTimeline,
  AnnouncementsSection,
  QuickActionsGrid,
  SectionHeader,
  GREETING_NAME,
  WORKPLACE_NAME,
  STATS,
  LEAVE_REQUESTS,
  NEW_HIRES,
  SALARY_CHANGES,
  SCHEDULE_ITEMS,
  INITIAL_ANNOUNCEMENTS,
  QUICK_ACTIONS,
  EXPIRING_DOCUMENTS,
  ONBOARDING_PROGRESS,
  type Announcement,
  type LeaveRequest,
  type QuickAction,
} from "@/components/screens/admin/dashboard";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const getFormattedDate = () => {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
  };
  return new Date().toLocaleDateString("en-US", options);
};

const HRAdminDashboard = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const greeting = useMemo(() => getGreeting(), []);
  const date = useMemo(() => getFormattedDate(), []);
  const [announcements, setAnnouncements] = useState<Announcement[]>(
    INITIAL_ANNOUNCEMENTS,
  );
  const [draft, setDraft] = useState("");

  const handlePost = () => {
    const text = draft.trim();
    if (!text) return;
    const newAnnouncement: Announcement = {
      id: Date.now(),
      text,
      time: "Just now",
    };
    setAnnouncements((prev) => [newAnnouncement, ...prev.slice(0, 2)]);
    setDraft("");
  };

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <Header
            greeting={greeting}
            name={GREETING_NAME}
            workplace={WORKPLACE_NAME}
            formattedDate={date}
            notificationCount={3}
            onBellPress={() => {}}
          />

          <StatsGrid stats={STATS} />

          <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
            <SectionHeader title="Requires Your Attention" badgeText="11 items" />
            <View style={{ gap: 12 }}>
              <LeaveRequestsCard
                requests={LEAVE_REQUESTS}
                onApprove={(_r: LeaveRequest) => {}}
                onReject={(_r: LeaveRequest) => {}}
                onViewAll={() => {}}
              />
              <NewHireOnboardingCard
                hires={NEW_HIRES}
                progress={ONBOARDING_PROGRESS}
                onCompleteSetup={() => {}}
              />
              <SalaryChangesCard changes={SALARY_CHANGES} onReviewAll={() => {}} />
              <ExpiringDocumentsCard documents={EXPIRING_DOCUMENTS} onReview={() => {}} />
            </View>
          </View>

          <ScheduleTimeline items={SCHEDULE_ITEMS} onViewCalendar={() => {}} />

          <AnnouncementsSection
            announcements={announcements}
            draft={draft}
            onDraftChange={setDraft}
            onPost={handlePost}
          />

          <QuickActionsGrid actions={QUICK_ACTIONS} onPress={(_a: QuickAction) => {}} />
        </ScrollView>
      </View>
    </View>
  );
};

export default HRAdminDashboard;
