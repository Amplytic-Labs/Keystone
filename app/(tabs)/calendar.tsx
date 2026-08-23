import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import {
  HeaderBar,
  TabSwitcher,
  LeaveBalanceRow,
  QuickApplyForm,
  MyRequestsList,
  CalendarGrid,
  UpcomingHolidays,
  TeamAwayList,
  TeamLeaveSummary,
  PendingApprovals,
  type LeaveTab,
} from "@/components/screens/tabs/calendar";

type UserRole = "employee" | "manager" | "admin" | "hr";

const USER_ROLE: UserRole = "manager" as UserRole;
const canApproveReject =
  USER_ROLE === "admin" || USER_ROLE === "hr" || USER_ROLE === "manager";

const LeaveManagementScreen = () => {
  const background = useThemeColor("background");

  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<LeaveTab>("myleave");

  const handleApply = () => {};

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          <HeaderBar onApply={handleApply} />
          <TabSwitcher activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === "myleave" && (
            <>
              <LeaveBalanceRow />
              <QuickApplyForm />
              <MyRequestsList canApproveReject={canApproveReject} />
            </>
          )}

          {activeTab === "calendar" && (
            <>
              <CalendarGrid />
              <UpcomingHolidays />
            </>
          )}

          {activeTab === "team" && (
            <>
              <TeamAwayList canApproveReject={canApproveReject} />
              <TeamLeaveSummary />
              {canApproveReject && <PendingApprovals />}
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

export default LeaveManagementScreen;
