import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { SUGGESTED_MENTORS } from "./data";
import type { Mentor, Availability } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const AVAILABILITY_CONFIG: Record<
  Availability,
  { bg: string; text: string; label: string }
> = {
  available: { bg: "rgba(34, 197, 94, 0.15)", text: "#22C55E", label: "Available" },
  busy: { bg: "rgba(245, 158, 11, 0.15)", text: "#F59E0B", label: "Limited" },
  full: { bg: "rgba(239, 68, 68, 0.15)", text: "#EF4444", label: "Full" },
};

type MentorCardProps = {
  mentor: Mentor;
};

const MentorCard = ({ mentor }: MentorCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const avail = AVAILABILITY_CONFIG[mentor.availability];
  const buttonBg = mentor.availability === "available" ? "#0E0F0C" : "#F4F2EC";
  const buttonTextColor = mentor.availability === "available" ? "#FFFFFF" : "#8A8A82";

  return (
    <View
      className="bg-surface rounded-[16px] p-[14px]"
      style={{
        flexDirection: "row",
        gap: 12,
        borderWidth: 1,
        borderColor: "rgba(14, 15, 12, 0.04)",
      }}
    >
      <LinearGradient
        colors={mentor.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 14,
            fontWeight: 700,
            color: "#FFFFFF",
          }}
        >
          {mentor.avatar}
        </Text>
      </LinearGradient>

      <View style={{ flex: 1, gap: 6 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 14,
                fontWeight: 600,
                color: foreground,
                lineHeight: 18,
              }}
            >
              {mentor.name}
            </Text>
            <Text className="text-[11px] text-muted-foreground">
              {`${mentor.role} \u00B7 ${mentor.department}`}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
            <StyledFeather name="star" size={12} color="#F59E0B" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 12,
                fontWeight: 600,
                color: foreground,
              }}
            >
              {mentor.rating}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          {mentor.expertise.slice(0, 3).map((exp, idx) => (
            <View
              key={idx}
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 9999,
                backgroundColor: background,
              }}
            >
              <Text
                className="text-[10px] text-foreground"
                style={{ fontFamily: "Inter-Regular" }}
              >
                {exp}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 2,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
              <StyledFeather name="users" size={10} color="#8A8A82" />
              <Text className="text-[10px] text-muted-foreground">
                {mentor.menteesCount} mentees
              </Text>
            </View>
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 9999,
                backgroundColor: avail.bg,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  fontWeight: 600,
                  color: avail.text,
                }}
              >
                {avail.label}
              </Text>
            </View>
          </View>

          <Pressable
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 8,
              backgroundColor: buttonBg,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            })}
          >
            <StyledFeather name="message-square" size={11} color={buttonTextColor} />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                fontWeight: 600,
                color: buttonTextColor,
              }}
            >
              Connect
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const MentorsTabContent = () => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16, gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <StyledFeather name="users" size={18} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              fontWeight: 700,
              color: foreground,
            }}
          >
            Suggested Mentors
          </Text>
        </View>
        <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
      </View>

      <Text className="text-[12px] text-muted-foreground">
        Based on your career goals & interests
      </Text>

      {SUGGESTED_MENTORS.map((mentor) => (
        <MentorCard key={mentor.id} mentor={mentor} />
      ))}

      <Pressable
        hitSlop={4}
        style={({ pressed }) => ({
          opacity: pressed ? 0.9 : 1,
          width: "100%",
          height: 48,
          backgroundColor: surface,
          borderRadius: 14,
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: border,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        })}
      >
        <StyledFeather name="user-plus" size={18} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            fontWeight: 600,
            color: foreground,
          }}
        >
          Find More Mentors
        </Text>
      </Pressable>
    </View>
  );
};

export default MentorsTabContent;
