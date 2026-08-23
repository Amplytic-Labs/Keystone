import React from "react";
import { View, Text, FlatList } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import {
  NewHireCard,
  ProgressOverview,
  TaskRow,
  ONBOARDING_TASKS,
} from "@/components/screens/hr/onboarding";

const OnboardingScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");

  const initialChecked: Record<string, boolean> = {};
  ONBOARDING_TASKS.forEach((task) => {
    initialChecked[task.id] = task.status === "completed";
  });

  const [checkedTasks, setCheckedTasks] = React.useState<Record<string, boolean>>(
    initialChecked,
  );

  const handleToggle = (id: string, next: boolean) => {
    setCheckedTasks((prev) => ({ ...prev, [id]: next }));
  };

  const completedCount = Object.values(checkedTasks).filter(Boolean).length;
  const totalCount = ONBOARDING_TASKS.length;

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList
          data={ONBOARDING_TASKS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 20 }}>
              <TaskRow
                task={item}
                isChecked={checkedTasks[item.id] || false}
                onToggle={handleToggle}
              />
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListHeaderComponent={
            <View>
              <View
                style={{
                  paddingHorizontal: 20,
                  paddingTop: 12,
                  paddingBottom: 16,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <BackButton onPress={() => router.back()} />
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 24,
                      color: foreground,
                      lineHeight: 30,
                      letterSpacing: -0.5,
                    }}
                  >
                    Onboarding
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 13,
                      color: mutedForeground,
                      marginTop: 2,
                    }}
                  >
                    Welcome aboard! Let's get you set up.
                  </Text>
                </View>
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <NewHireCard
                  completedTasks={completedCount}
                  totalTasks={totalCount}
                />
              </View>

              <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
                <ProgressOverview
                  completedTasks={completedCount}
                  totalTasks={totalCount}
                />
              </View>

              <View style={{ height: 16 }} />
            </View>
          }
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default OnboardingScreen;
