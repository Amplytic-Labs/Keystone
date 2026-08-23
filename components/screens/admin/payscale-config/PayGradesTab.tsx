import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ComponentProps } from "react";
import PayGradeCard from "./PayGradeCard";
import { PAY_GRADES } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type AddButtonProps = {
  label: string;
  onPress?: () => void;
  iconName?: IconName;
};

const AddButton = ({ label, onPress, iconName = "plus" }: AddButtonProps) => {
  const mutedForeground = useThemeColor("muted");
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: "#D6D4CC",
        borderStyle: "dashed",
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <StyledFeather name={iconName} size={20} color="#8A8A82" />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 14,
          color: mutedForeground,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const PayGradesTab = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: "#0E0F0C",
            borderRadius: 16,
            paddingVertical: 14,
            paddingHorizontal: 12,
            gap: 4,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 10,
              color: "rgba(244, 242, 236, 0.6)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              textAlign: "center",
            }}
          >
            Total Grades
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              color: accent,
            }}
          >
            8
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            backgroundColor: surface,
            borderRadius: 16,
            paddingVertical: 14,
            paddingHorizontal: 12,
            gap: 4,
            alignItems: "center",
            borderWidth: 1,
            borderColor: border,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 10,
              color: mutedForeground,
              textTransform: "uppercase",
              letterSpacing: 0.5,
              textAlign: "center",
            }}
          >
            Employees
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              color: foreground,
            }}
          >
            32
          </Text>
        </View>

        <View
          style={{
            flex: 1,
            backgroundColor: surface,
            borderRadius: 16,
            paddingVertical: 14,
            paddingHorizontal: 12,
            gap: 4,
            alignItems: "center",
            borderWidth: 1,
            borderColor: border,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 10,
              color: mutedForeground,
              textTransform: "uppercase",
              letterSpacing: 0.5,
              textAlign: "center",
            }}
          >
            Max Range
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 18,
              color: foreground,
            }}
          >
            $250K
          </Text>
        </View>
      </View>

      {PAY_GRADES.map((grade) => (
        <PayGradeCard key={grade.id} grade={grade} />
      ))}

      <AddButton label="Add New Grade" />
    </View>
  );
};

export default PayGradesTab;
