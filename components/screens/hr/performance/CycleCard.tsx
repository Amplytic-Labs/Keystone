import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import type { PerformanceCycleRow } from "./data";

const StyledFeather = withUniwind(Feather);

type CycleCardProps = {
  cycle: PerformanceCycleRow | null;
  cycles: PerformanceCycleRow[];
  avgProgress: number;
  onSelectCycle?: () => void;
};

const CycleCard = ({ cycle, cycles, avgProgress, onSelectCycle }: CycleCardProps) => {
  const accent = useThemeColor("accent");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const cycleName = cycle?.name || "No Active Cycle";
  const cycleStatus = cycle?.status || "—";

  return (
    <View>
      <LinearGradient
        colors={["#0E0F0C", "#2a2b28"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          borderRadius: 20,
          padding: 18,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ gap: 4, flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 11,
              color: "rgba(244, 242, 236, 0.5)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Current Cycle · {cycleStatus}
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 20,
              color: "#FFFFFF",
            }}
            numberOfLines={1}
          >
            {cycleName}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: accent,
            }}
          >
            {avgProgress}% avg progress
          </Text>
          {cycle ? (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: "rgba(244, 242, 236, 0.6)",
                marginTop: 2,
              }}
            >
              {new Date(cycle.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })} → {new Date(cycle.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </Text>
          ) : null}
        </View>

        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: "rgba(255, 90, 31, 0.15)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="award" size={26} color="#FF5A1F" />
        </View>
      </LinearGradient>

      {cycles.length > 1 && onSelectCycle && (
        <Pressable
          onPress={onSelectCycle}
          style={({ pressed }) => ({
            opacity: pressed ? 0.85 : 1,
            marginTop: 8,
            paddingVertical: 8,
            paddingHorizontal: 12,
            backgroundColor: "rgba(107, 114, 128, 0.1)",
            borderRadius: 10,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          })}
        >
          <StyledFeather name="repeat" size={12} color={mutedForeground} />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: foreground,
            }}
          >
            Switch Cycle ({cycles.length})
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default CycleCard;
