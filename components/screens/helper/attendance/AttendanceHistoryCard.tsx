import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { HISTORY_DATA } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const AttendanceHistoryCard = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
      <View
        className="bg-surface"
        style={{
          borderRadius: 24,
          padding: 20,
          gap: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontWeight: "700",
            fontSize: 17,
            color: foreground,
          }}
        >
          Recent History
        </Text>

        <View style={{ gap: 12 }}>
          {HISTORY_DATA.map((item, index) => {
            const isAlt = index % 2 === 0;
            return (
              <View
                key={item.date}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  backgroundColor: isAlt ? "#F9F8F5" : "#FFFFFF",
                  borderRadius: 16,
                  borderWidth: isAlt ? 0 : 1,
                  borderColor: "#F0EDE5",
                }}
              >
                <View style={{ gap: 2, minWidth: 90 }}>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontWeight: "500",
                      fontSize: 13,
                      color: foreground,
                    }}
                  >
                    {item.date}
                  </Text>
                  {item.isLate && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 3,
                      }}
                    >
                      <StyledFeather name="alert-triangle" size={10} color="#EF4444" />
                      <Text
                        style={{
                          fontFamily: "Inter-Medium",
                          fontWeight: "500",
                          fontSize: 10,
                          color: "#EF4444",
                        }}
                      >
                        Late
                      </Text>
                    </View>
                  )}
                </View>

                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    backgroundColor: item.badgeColor,
                    borderRadius: 12,
                    minWidth: 70,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontWeight: "600",
                      fontSize: 11,
                      color: item.textColor,
                      textAlign: "center",
                    }}
                  >
                    {item.status}
                  </Text>
                </View>

                <View style={{ alignItems: "flex-end", gap: 2 }}>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontWeight: "600",
                      fontSize: 12,
                      color: foreground,
                    }}
                  >
                    {item.checkIn}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 11,
                        color: mutedForeground,
                      }}
                    >
                      {item.hours}
                    </Text>
                    {item.overtime && (
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 2,
                          paddingHorizontal: 5,
                          paddingVertical: 1,
                          backgroundColor: "rgba(90, 169, 90, 0.12)",
                          borderRadius: 4,
                        }}
                      >
                        <StyledFeather name="watch" size={8} color="#5AA95A" />
                        <Text
                          style={{
                            fontFamily: "Inter-SemiBold",
                            fontWeight: "600",
                            fontSize: 9,
                            color: "#5AA95A",
                          }}
                        >
                          +{item.overtime}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default AttendanceHistoryCard;
