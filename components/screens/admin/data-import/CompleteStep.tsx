import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type CompleteStepProps = {
  sendInvitations: boolean;
  onGoToDashboard: () => void;
  onAddMore: () => void;
};

const SUMMARY_ROWS = [
  { label: "Total processed", value: "5", color: "#0E0F0C" },
  { label: "Successfully imported", value: "4", color: "#22C55E" },
  { label: "With warnings", value: "1", color: "#F59E0B" },
  { label: "Failed", value: "0", color: "#8A8A82" },
];

const CompleteStep = ({ sendInvitations, onGoToDashboard, onAddMore }: CompleteStepProps) => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 32, gap: 24, alignItems: "center" }}>
      <View
        style={{
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: "rgba(34, 197, 94, 0.08)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: "rgba(34, 197, 94, 0.15)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="check-circle" size={56} color="#22C55E" />
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 26,
            color: "#0E0F0C",
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Successfully imported!
        </Text>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 16,
            color: "#22C55E",
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          4 employees added to your workspace
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: "#8A8A82",
            textAlign: "center",
          }}
        >
          1 record had warnings —{" "}
          <Text
            style={{
              color: "#FF5A1F",
              fontFamily: "Inter-Medium",
            }}
          >
            Download error log
          </Text>
        </Text>
      </View>

      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 20,
          padding: 20,
          width: "100%",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#0E0F0C",
            marginBottom: 16,
          }}
        >
          Import Summary
        </Text>
        <View style={{ gap: 12 }}>
          {SUMMARY_ROWS.map((item, i) => (
            <View
              key={item.label}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: i < 3 ? 12 : 0,
                borderBottomWidth: i < 3 ? 1 : 0,
                borderBottomColor: "#F4F2EC",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: "#8A8A82",
                }}
              >
                {item.label}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 16,
                  color: item.color,
                }}
              >
                {item.value}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {sendInvitations && (
        <View
          style={{
            backgroundColor: "#FFF5EF",
            borderRadius: 16,
            paddingVertical: 16,
            paddingHorizontal: 20,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            width: "100%",
          }}
        >
          <StyledFeather name="mail" size={20} color="#FF5A1F" />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#0E0F0C",
              }}
            >
              Invitation emails sent
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: "#8A8A82",
                marginTop: 2,
              }}
            >
              New employees will receive setup instructions
            </Text>
          </View>
        </View>
      )}

      <View style={{ gap: 12, width: "100%" }}>
        <Pressable
          onPress={onGoToDashboard}
          style={({ pressed }) => ({
            width: "100%",
            height: 52,
            backgroundColor: "#0E0F0C",
            borderRadius: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: pressed ? 0.92 : 1,
          })}
        >
          <StyledFeather name="grid" size={18} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: "#FFFFFF",
            }}
          >
            Go to Dashboard
          </Text>
        </Pressable>

        <Pressable
          onPress={onAddMore}
          style={({ pressed }) => ({
            width: "100%",
            height: 48,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            borderWidth: 2,
            borderColor: "#E3E0D7",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="rotate-ccw" size={16} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 14,
              color: "#8A8A82",
            }}
          >
            Add More Data
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default CompleteStep;
