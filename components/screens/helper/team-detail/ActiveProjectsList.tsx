import React from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar } from "@/components/common/charts";
import { ACTIVE_PROJECTS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ActiveProjectsListProps = {
  onSeeAll?: () => void;
};

const ActiveProjectsList = ({ onSeeAll }: ActiveProjectsListProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 200, 80);
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            fontWeight: "600",
            color: foreground,
          }}
        >
          Active Projects
        </Text>
        <Pressable onPress={onSeeAll} hitSlop={8}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              fontWeight: "600",
              color: accent,
            }}
          >
            See all
          </Text>
        </Pressable>
      </View>

      <View style={{ gap: 8 }}>
        {ACTIVE_PROJECTS.map((project) => (
          <View
            key={project.name}
            className="bg-surface"
            style={{
              borderRadius: 14,
              paddingVertical: 12,
              paddingHorizontal: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: project.color + "15",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather name="trending-up" size={16} color={project.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 14,
                  fontWeight: "600",
                  color: foreground,
                  marginBottom: 4,
                }}
              >
                {project.name}
              </Text>
              <ProgressBar
                progress={project.progress}
                width={barWidth}
                height={4}
                color={project.color}
                trackColor="#F4F2EC"
                radius={9999}
              />
            </View>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 13,
                fontWeight: "600",
                color: project.color,
              }}
            >
              {project.progress}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default ActiveProjectsList;
