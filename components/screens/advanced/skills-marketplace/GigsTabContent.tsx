import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { GIG_OPPORTUNITIES } from "./data";
import type { GigOpportunity } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type GigCardProps = {
  gig: GigOpportunity;
  onApply: () => void;
};

const GigCard = ({ gig, onApply }: GigCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  return (
    <View
      className="bg-surface rounded-[18px]"
      style={{
        overflow: "hidden",
        borderWidth: gig.isHot ? 2 : 1,
        borderColor: gig.isHot ? "#FF5A1F" : "rgba(14, 15, 12, 0.06)",
      }}
    >
      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1 }}>
            {gig.isHot && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: 9999,
                  backgroundColor: "rgba(255, 90, 31, 0.12)",
                  marginBottom: 6,
                  alignSelf: "flex-start",
                }}
              >
                <StyledFeather name="zap" size={11} color="#FF5A1F" />
                <Text
                  style={{
                    fontFamily: "Inter-Bold",
                    fontSize: 10,
                    fontWeight: 700,
                    color: accent,
                  }}
                >
                  HOT
                </Text>
              </View>
            )}
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 15,
                fontWeight: 700,
                color: foreground,
                lineHeight: 20,
                marginBottom: 6,
              }}
            >
              {gig.title}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <StyledFeather name="map-pin" size={11} color="#8A8A82" />
                <Text className="text-[11px] text-muted-foreground">
                  {gig.department}
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <StyledFeather name="clock" size={11} color="#8A8A82" />
                <Text className="text-[11px] text-muted-foreground">
                  {gig.duration}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View
        style={{
          paddingHorizontal: 16,
          paddingBottom: 12,
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 6,
        }}
      >
        {gig.skillsNeeded.map((skill, idx) => (
          <View
            key={idx}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 9999,
              backgroundColor: background,
            }}
          >
            <Text
              className="text-[11px] font-medium text-foreground"
              style={{ fontFamily: "Inter-Medium" }}
            >
              {skill}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderTopWidth: 1,
          borderTopColor: separator,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <StyledFeather name="users" size={11} color="#8A8A82" />
            <Text className="text-[11px] text-muted-foreground">
              {gig.applicants} applied
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <StyledFeather name="calendar" size={11} color="#8A8A82" />
            <Text className="text-[11px] text-muted-foreground">
              Due {gig.deadline}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onApply}
          hitSlop={4}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: "#0E0F0C",
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          })}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            Apply
          </Text>
          <StyledFeather name="arrow-up-right" size={12} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
};

type GigsTabContentProps = {
  onApply: (gig: GigOpportunity) => void;
  onBrowseAll: () => void;
};

const GigsTabContent = ({ onApply, onBrowseAll }: GigsTabContentProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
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
          <StyledFeather name="briefcase" size={18} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              fontWeight: 700,
              color: foreground,
            }}
          >
            Internal Gig Opportunities
          </Text>
        </View>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 12,
            fontWeight: 600,
            color: accent,
          }}
        >
          {GIG_OPPORTUNITIES.length} open
        </Text>
      </View>

      <Text className="text-[12px] text-muted-foreground">
        Expand your experience across teams
      </Text>

      {GIG_OPPORTUNITIES.map((gig) => (
        <GigCard key={gig.id} gig={gig} onApply={() => onApply(gig)} />
      ))}

      <Pressable
        onPress={onBrowseAll}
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
        <StyledFeather name="zap" size={18} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            fontWeight: 600,
            color: foreground,
          }}
        >
          Browse All Gigs
        </Text>
      </Pressable>
    </View>
  );
};

export default GigsTabContent;
