import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { OffboardingEmployee } from "./types";

const StyledFeather = withUniwind(Feather);

type ActiveOffboardingsCardProps = {
  employees: OffboardingEmployee[];
};

const ActiveOffboardingsCard = ({ employees }: ActiveOffboardingsCardProps) => {
  return (
    <View
      className="bg-surface rounded-[20px] p-5"
      style={{ marginHorizontal: 24, marginTop: 16 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: "rgba(255, 90, 31, 0.1)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="user-x" size={18} color="#FF5A1F" />
        </View>
        <Text
          className="text-[14px] font-semibold text-foreground"
          style={{fontFamily: "Inter-SemiBold", flex: 1 }}
        >
          {employees.length} employees in offboarding process
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        {employees.map((employee, index) => {
          const isFirst = index === 0;
          return (
            <View
              key={employee.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 12,
                backgroundColor: isFirst ? "rgba(255, 90, 31, 0.1)" : "#F9F8F6",
                borderWidth: isFirst ? 1 : 0,
                borderColor: isFirst ? "rgba(255, 90, 31, 0.2)" : "transparent",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    backgroundColor: isFirst ? "#FF5A1F" : "#EBE8E0",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 11,
                      fontWeight: 700,
                      color: isFirst ? "#FFFFFF" : "#0E0F0C",
                    }}
                  >
                    {employee.initials}
                  </Text>
                </View>
                <Text
                  className="text-[13px] font-medium text-foreground"
                 style={{fontFamily: "Inter-Medium"}}>
                  {employee.name}
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <StyledFeather
                  name="clock"
                  size={12}
                  color={isFirst ? "#FF5A1F" : "#8A8A82"}
                />
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 11,
                    fontWeight: 500,
                    color: isFirst ? "#FF5A1F" : "#8A8A82",
                  }}
                >
                  {employee.lastDay}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default ActiveOffboardingsCard;
