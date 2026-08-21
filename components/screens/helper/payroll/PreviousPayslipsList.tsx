import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { PREVIOUS_PAYSLIPS } from "./data";

const StyledFeather = withUniwind(Feather);

type PreviousPayslipsListProps = {
  onViewAll?: () => void;
  onDownload?: (month: string) => void;
};

const PreviousPayslipsList = ({ onViewAll, onDownload }: PreviousPayslipsListProps) => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20 }}>
      <View
        className="bg-surface"
        style={{
          borderRadius: 24,
          paddingVertical: 20,
          paddingHorizontal: 24,
          gap: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 17,
              fontWeight: "700",
              color: "#0E0F0C",
              letterSpacing: -0.34,
            }}
          >
            Previous Payslips
          </Text>
          <Pressable
            onPress={onViewAll}
            hitSlop={8}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingVertical: 4,
            })}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                fontWeight: "600",
                color: "#FF5A1F",
              }}
            >
              View All
            </Text>
            <StyledFeather name="arrow-right" size={14} color="#FF5A1F" />
          </Pressable>
        </View>

        {PREVIOUS_PAYSLIPS.map((payslip, index) => {
          const isLast = index === PREVIOUS_PAYSLIPS.length - 1;
          return (
            <View
              key={payslip.month}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                paddingVertical: 12,
                borderBottomColor: "#F4F2EC",
                borderBottomWidth: isLast ? 0 : 1,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 14,
                    fontWeight: "500",
                    color: "#0E0F0C",
                  }}
                >
                  {payslip.month}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    backgroundColor: "rgba(255, 90, 31, 0.15)",
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                  }}
                >
                  <StyledFeather name="check-circle" size={12} color="#FF5A1F" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 11,
                      fontWeight: "600",
                      color: "#FF5A1F",
                    }}
                  >
                    {payslip.status}
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 15,
                    fontWeight: "600",
                    color: "#0E0F0C",
                  }}
                >
                  {payslip.amount}
                </Text>
                <Pressable
                  onPress={() => onDownload?.(payslip.month)}
                  hitSlop={4}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.85 : 1,
                    width: 32,
                    height: 32,
                    backgroundColor: "#F4F2EC",
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                  })}
                >
                  <StyledFeather name="download" size={14} color="#8A8A82" />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default PreviousPayslipsList;
