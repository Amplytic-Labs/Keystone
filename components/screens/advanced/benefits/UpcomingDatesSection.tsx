import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { UpcomingDate } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type UpcomingDatesSectionProps = {
  dates: UpcomingDate[];
};

const UpcomingDatesSection = ({ dates }: UpcomingDatesSectionProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <View className="bg-surface rounded-[24px] p-5">
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            marginBottom: 16,
          }}
        >
          <StyledFeather name="clock" size={18} color="#0E0F0C" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontWeight: 600,
              fontSize: 16,
              lineHeight: 20,
              color: foreground,
            }}
          >
            Upcoming Dates
          </Text>
        </View>

        <View>
          {dates.map((item) => (
            <View
              key={item.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingVertical: 12,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: item.isUrgent ? "#FEF3C7" : "#EBE8E0",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather
                  name="calendar"
                  size={16}
                  color={item.isUrgent ? "#F59E0B" : "#8A8A82"}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  className="text-[13px] font-medium text-foreground"
                  style={{fontFamily: "Inter-Medium", lineHeight: 18 }}
                >
                  {item.event}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: item.isUrgent ? "#F59E0B" : "#8A8A82",
                    fontWeight: item.isUrgent ? 600 : 400,
                  }}
                >
                  {item.date}
                </Text>
              </View>

              {item.isUrgent && (
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 6,
                    backgroundColor: "#FEF3C7",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 10,
                      fontWeight: 600,
                      color: "#B45309",
                      letterSpacing: 0.3,
                    }}
                  >
                    URGENT
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default UpcomingDatesSection;
