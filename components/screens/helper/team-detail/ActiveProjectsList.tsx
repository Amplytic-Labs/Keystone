import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ACTIVE_PROJECTS } from "./data";

const StyledFeather = withUniwind(Feather);

type ActiveProjectsListProps = {
  onSeeAll?: () => void;
};

const ActiveProjectsList = ({ onSeeAll }: ActiveProjectsListProps) => {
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
            color: "#0E0F0C",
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
              color: "#FF5A1F",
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
                  color: "#0E0F0C",
                  marginBottom: 4,
                }}
              >
                {project.name}
              </Text>
              <View
                style={{
                  width: "100%",
                  height: 4,
                  backgroundColor: "#F4F2EC",
                  borderRadius: 9999,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    width: `${project.progress}%`,
                    height: "100%",
                    backgroundColor: project.color,
                    borderRadius: 9999,
                  }}
                />
              </View>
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
