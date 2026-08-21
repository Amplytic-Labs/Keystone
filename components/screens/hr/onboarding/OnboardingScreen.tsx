import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { BackButton } from "@/components/common/BackButton";
import NewHireCard from "./NewHireCard";
import ProgressOverview from "./ProgressOverview";
import TaskRow from "./TaskRow";
import { ONBOARDING_TASKS } from "./data";

const OnboardingScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();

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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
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
                  color: "#0E0F0C",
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
                  color: "#8A8A82",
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

          <View style={{ paddingHorizontal: 20, marginTop: 16, gap: 12 }}>
            {ONBOARDING_TASKS.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isChecked={checkedTasks[task.id] || false}
                onToggle={handleToggle}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default OnboardingScreen;
