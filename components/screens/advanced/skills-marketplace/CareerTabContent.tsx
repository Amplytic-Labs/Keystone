import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { CAREER_PATH } from "./data";
import type { CareerPathStep } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type CareerLadderProps = {};

const CareerLadder = ({}: CareerLadderProps) => {
  return (
    <View
      style={{
        backgroundColor: "#0E0F0C",
        borderRadius: 20,
        padding: 20,
        gap: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 15,
            fontWeight: 600,
            color: "#FFFFFF",
          }}
        >
          Career Path
        </Text>
        <StyledFeather name="trending-up" size={18} color="#FF5A1F" />
      </View>

      {CAREER_PATH.map((step: CareerPathStep, index: number) => {
        const isLast = index === CAREER_PATH.length - 1;
        const indicatorBg = step.isCurrent
          ? "#FF5A1F"
          : step.isNext
          ? "rgba(255, 90, 31, 0.3)"
          : "rgba(255, 255, 255, 0.1)";
        return (
          <View key={step.role}>
            <View
              style={{
                flexDirection: "row",
                gap: 12,
                padding: step.isCurrent ? 14 : 12,
                borderRadius: 14,
                backgroundColor: step.isCurrent
                  ? "rgba(255, 90, 31, 0.15)"
                  : "rgba(255, 255, 255, 0.05)",
                borderWidth: step.isNext ? 1 : 0,
                borderColor: step.isNext ? "rgba(255, 90, 31, 0.3)" : "transparent",
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: indicatorBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {step.isCurrent ? (
                  <StyledFeather name="briefcase" size={16} color="#FFFFFF" />
                ) : step.isNext ? (
                  <StyledFeather name="target" size={16} color="#FF5A1F" />
                ) : (
                  <StyledFeather name="award" size={16} color="rgba(255,255,255,0.4)" />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 2,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 14,
                      fontWeight: 700,
                      color:
                        step.isCurrent || step.isNext
                          ? "#FFFFFF"
                          : "rgba(255,255,255,0.7)",
                    }}
                  >
                    {step.role}
                  </Text>
                  {step.isCurrent && (
                    <View
                      style={{
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 9999,
                        backgroundColor: "#FF5A1F",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-Bold",
                          fontSize: 9,
                          fontWeight: 700,
                          color: "#FFFFFF",
                        }}
                      >
                        YOU ARE HERE
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: step.isNext ? "#FF5A1F" : "rgba(255,255,255,0.5)",
                  }}
                >
                  {step.timeline}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 4,
                    marginTop: 8,
                  }}
                >
                  {step.skillsRequired.map((skill, idx) => (
                    <View
                      key={idx}
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 9999,
                        backgroundColor: "rgba(255, 255, 255, 0.08)",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 10,
                          color: "rgba(255,255,255,0.7)",
                        }}
                      >
                        {skill}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            {!isLast && (
              <View style={{ paddingLeft: 17, marginLeft: 1, paddingBottom: 8 }}>
                <View
                  style={{
                    width: 2,
                    height: 16,
                    backgroundColor: "rgba(255, 90, 31, 0.4)",
                    borderRadius: 1,
                  }}
                />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

type QuickActionCardProps = {
  iconName: "info" | "bar-chart-2";
  title: string;
  subtitle: string;
  bgColor: string;
  iconColor: string;
  onPress: () => void;
};

const QuickActionCard = ({
  iconName,
  title,
  subtitle,
  bgColor,
  iconColor,
  onPress,
}: QuickActionCardProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({
        opacity: pressed ? 0.9 : 1,
        flex: 1,
        padding: 14,
        backgroundColor: surface,
        borderRadius: 14,
        gap: 8,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: bgColor,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={iconName} size={18} color={iconColor} />
      </View>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 13,
          fontWeight: 600,
          color: foreground,
        }}
      >
        {title}
      </Text>
      <Text className="text-[11px] text-muted-foreground">{subtitle}</Text>
    </Pressable>
  );
};

const CareerTabContent = () => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16, gap: 16 }}>
      <CareerLadder />

      <View style={{ flexDirection: "row", gap: 10 }}>
        <QuickActionCard
          iconName="info"
          title="Set Goals"
          subtitle="Define your path"
          bgColor="rgba(99, 102, 241, 0.12)"
          iconColor="#6366F1"
          onPress={() => {}}
        />
        <QuickActionCard
          iconName="bar-chart-2"
          title="View Progress"
          subtitle="Track milestones"
          bgColor="rgba(34, 197, 94, 0.12)"
          iconColor="#22C55E"
          onPress={() => {}}
        />
      </View>
    </View>
  );
};

export default CareerTabContent;
