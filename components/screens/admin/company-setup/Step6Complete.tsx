import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { WELCOME_CHECKLIST } from "./data";
import type { WelcomeChecklistItem } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type Step6CompleteProps = {
  companyName: string;
  employeeCount: number;
  onGoToDashboard: () => void;
  onInviteTeam: () => void;
};

const Step6Complete = ({
  companyName,
  employeeCount,
  onGoToDashboard,
  onInviteTeam,
}: Step6CompleteProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const [checklist, setChecklist] = useState<WelcomeChecklistItem[]>(
    WELCOME_CHECKLIST,
  );

  const toggleItem = (index: number) => {
    setChecklist((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, done: !item.done } : item,
      ),
    );
  };

  const stats = [
    { label: "Company Profile", value: "Done", color: "#22C55E" },
    { label: "Payroll Setup", value: "Done", color: "#22C55E" },
    {
      label: "Employees",
      value: employeeCount.toString(),
      color: accent,
    },
  ];

  return (
    <View style={{ alignItems: "center", paddingVertical: 20, gap: 24 }}>
      <View
        style={{
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: "#FFF5ED",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="award" size={40} color="#FFFFFF" />
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 28,
            color: foreground,
            letterSpacing: -0.75,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          You are all set!
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 15,
            color: mutedForeground,
            lineHeight: 22,
            textAlign: "center",
          }}
        >
          <Text style={{ color: foreground, fontFamily: "Inter-Bold" }}>
            {companyName || "Your Company"}
          </Text>{" "}
          is ready to go.
          {employeeCount > 0
            ? ` ${employeeCount} employee${employeeCount > 1 ? "s" : ""} imported.`
            : ""}
        </Text>
      </View>

      <View
        style={{
          width: "100%",
          backgroundColor: surface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 14,
          }}
        >
          <StyledFeather name="zap" size={16} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: foreground,
            }}
          >
            What is next?
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          {checklist.map((item, index) => (
            <Pressable
              key={index}
              onPress={() => toggleItem(index)}
              hitSlop={4}
              style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 8,
                  paddingHorizontal: 4,
                }}
              >
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: item.done ? 0 : 2,
                    borderColor: border,
                    backgroundColor: item.done ? "#22C55E" : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.done && (
                    <StyledFeather name="check" size={12} color="#FFFFFF" />
                  )}
                </View>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 14,
                    color: item.done ? "#8A8A82" : "#0E0F0C",
                    textDecorationLine: item.done ? "line-through" : "none",
                  }}
                >
                  {item.label}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={onGoToDashboard}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      >
        <View
          style={{
            width: "100%",
            height: 56,
            backgroundColor: "#0E0F0C",
            borderRadius: 28,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <StyledFeather name="grid" size={20} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 15,
              color: "#FFFFFF",
              letterSpacing: 0.3,
            }}
          >
            Go to Dashboard
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onInviteTeam}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            width: "100%",
            height: 52,
            backgroundColor: surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: border,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <StyledFeather name="user-plus" size={18} color="#0E0F0C" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 15,
              color: foreground,
            }}
          >
            Invite Team Members
          </Text>
        </View>
      </Pressable>

      <View
        style={{
          width: "100%",
          flexDirection: "row",
          gap: 10,
        }}
      >
        {stats.map((stat, idx) => (
          <View
            key={idx}
            style={{
              flex: 1,
              backgroundColor: background,
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 8,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: stat.color,
                marginBottom: 4,
              }}
            >
              {stat.value}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
                textAlign: "center",
              }}
            >
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default Step6Complete;
