import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Switch, useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SummaryStepProps = {
  sendInvitations: boolean;
  onToggleInvitations: (value: boolean) => void;
  isImporting: boolean;
  importProgress: number;
  onStartImport: () => void;
};

const SummaryStep = ({
  sendInvitations,
  onToggleInvitations,
  isImporting,
  importProgress,
  onStartImport,
}: SummaryStepProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 24, gap: 20 }}>
      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 24,
          padding: 24,
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <StyledFeather name="users" size={32} color="#FFFFFF" />
        </View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 22,
            color: "#FFFFFF",
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Ready to import 5 records
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: "rgba(255, 255, 255, 0.6)",
            marginBottom: 20,
            textAlign: "center",
          }}
        >
          Review the breakdown below before proceeding
        </Text>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <SummaryStat count="4" label="New employees" color="#22C55E" />
          <SummaryStat count="1" label="Updates" color="#F59E0B" />
          <SummaryStat count="0" label="Skipped" color="#8A8A82" />
        </View>
      </View>

      <View
        style={{
          backgroundColor: surface,
          borderRadius: 16,
          padding: 18,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <Switch
          isSelected={sendInvitations}
          onSelectedChange={onToggleInvitations}
          className="w-[48px] h-[28px]"
        >
          <Switch.Thumb className="w-[22px] h-[22px]" />
        </Switch>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: foreground,
              marginBottom: 2,
            }}
          >
            Send invitation emails to new employees
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            They&apos;ll receive setup instructions automatically
          </Text>
        </View>
        <StyledFeather name="mail" size={18} color={sendInvitations ? "#FF5A1F" : "#C4C4BE"} />
      </View>

      {isImporting && (
        <View style={{ backgroundColor: surface, borderRadius: 16, padding: 20, alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 14,
              color: foreground,
              marginBottom: 12,
            }}
          >
            Importing data...
          </Text>
          <View
            style={{
              width: "100%",
              height: 12,
              backgroundColor: background,
              borderRadius: 6,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${Math.min(importProgress, 100)}%`,
                height: "100%",
                backgroundColor: "#FF5A1F",
                borderRadius: 6,
              }}
            />
          </View>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
              marginTop: 8,
            }}
          >
            {Math.min(Math.round(importProgress), 100)}% complete
          </Text>
        </View>
      )}

      {!isImporting && (
        <Pressable
          onPress={onStartImport}
          style={({ pressed }) => ({
            width: "100%",
            height: 56,
            backgroundColor: "#FF5A1F",
            borderRadius: 28,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            opacity: pressed ? 0.92 : 1,
            shadowColor: "#FF5A1F",
            shadowOpacity: 0.3,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 4 },
            elevation: 4,
          })}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 16,
              color: "#FFFFFF",
              letterSpacing: 0.3,
            }}
          >
            Start Import
          </Text>
          <StyledFeather name="upload" size={20} color="#FFFFFF" />
        </Pressable>
      )}
    </View>
  );
};

const SummaryStat = ({ count, label, color }: { count: string; label: string; color: string }) => (
  <View
    style={{
      flex: 1,
      backgroundColor: "rgba(255, 255, 255, 0.08)",
      borderRadius: 16,
      paddingVertical: 16,
      paddingHorizontal: 12,
      alignItems: "center",
    }}
  >
    <Text
      style={{
        fontFamily: "SpaceGrotesk-Bold",
        fontSize: 24,
        color,
        marginBottom: 4,
      }}
    >
      {count}
    </Text>
    <Text
      style={{
        fontFamily: "Inter-Regular",
        fontSize: 11,
        color: "rgba(255, 255, 255, 0.6)",
        textAlign: "center",
      }}
    >
      {label}
    </Text>
  </View>
);

export default SummaryStep;
