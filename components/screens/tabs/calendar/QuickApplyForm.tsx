import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
} from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { LEAVE_TYPES } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const QuickApplyForm = () => {
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [reasonText, setReasonText] = useState("");
  const [leaveTypeOpen, setLeaveTypeOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");

  const toggleLeaveType = () => setLeaveTypeOpen((v) => !v);
  const pickType = (type: string) => {
    setSelectedType(type);
    setLeaveTypeOpen(false);
  };

  return (
    <View className="px-6 pb-5">
      <View className="bg-surface rounded-[24px] p-[18px] gap-3.5">
        <Text className="text-[16px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
          Quick Apply
        </Text>

        <View style={{ zIndex: leaveTypeOpen ? 50 : 0 }}>
          <Pressable
            onPress={toggleLeaveType}
            className="flex-row items-center justify-between px-3.5 py-3 rounded-[14px] bg-background"
          >
            <Text
              className="text-[13px] font-normal"
              style={{fontFamily: "Inter-Regular", color: selectedType ? "#0E0F0C" : "#8A8A82" }}
            >
              {selectedType || "Select leave type..."}
            </Text>
            <StyledFeather name="chevron-down" size={16} className="text-muted-foreground" />
          </Pressable>

          {leaveTypeOpen && (
            <View
              className="absolute left-0 right-0 bg-surface rounded-[14px] overflow-hidden"
              style={{
                top: "100%",
                marginTop: 4,
                shadowColor: "#0E0F0C",
                shadowOpacity: 0.12,
                shadowRadius: 12,
                shadowOffset: { width: 0, height: 8 },
                elevation: 8,
                zIndex: 50,
              }}
            >
              {LEAVE_TYPES.map((type, idx) => (
                <Pressable
                  key={type}
                  onPress={() => pickType(type)}
                  className="px-3.5 py-3"
                  style={{
                    borderBottomWidth: idx < LEAVE_TYPES.length - 1 ? 1 : 0,
                    borderBottomColor: separator,
                    backgroundColor:
                      selectedType === type ? "#F9F8F5" : "transparent",
                  }}
                >
                  <Text className="text-[13px] text-foreground">{type}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <Pressable className="flex-row items-center justify-between px-3.5 py-3 rounded-[14px] bg-background">
          <View className="flex-row items-center gap-2.5">
            <StyledFeather name="calendar" size={16} className="text-muted-foreground" />
            <Text className="text-[13px] font-normal text-muted-foreground" style={{fontFamily: "Inter-Regular"}}>
              Start → End date
            </Text>
          </View>
        </Pressable>

        <View className="flex-row items-center justify-between px-3.5 py-3 rounded-[14px] bg-background">
          <View className="flex-row items-center gap-2.5">
            <StyledFeather name="clock" size={16} className="text-muted-foreground" />
            <View className="flex-row items-center">
              <Text className="text-[13px] font-medium text-foreground" style={{fontFamily: "Inter-Medium"}}>
                Half Day
              </Text>
              {isHalfDay && (
                <Text
                  className="ml-2 font-bold text-[12px] text-accent"
                  style={{fontFamily: "Inter-Bold", backgroundColor: "rgba(255, 90, 31, 0.1)",
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 6,
                  }}
                >
                  0.5d
                </Text>
              )}
            </View>
          </View>
          <Pressable
            onPress={() => setIsHalfDay((v) => !v)}
            hitSlop={8}
            style={{
              width: 44,
              height: 26,
              borderRadius: 13,
              backgroundColor: isHalfDay ? "#FF5A1F" : "#D1CEC6",
              padding: 0,
            }}
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: surface,
                position: "absolute",
                top: 2,
                left: isHalfDay ? 20 : 2,
                shadowColor: "#000000",
                shadowOpacity: 0.15,
                shadowRadius: 3,
                shadowOffset: { width: 0, height: 1 },
                elevation: 2,
              }}
            />
          </Pressable>
        </View>

        <View className="px-3.5 py-3 rounded-[14px] bg-background">
          <TextInput
            value={reasonText}
            onChangeText={setReasonText}
            placeholder="Enter reason for leave..."
            placeholderTextColor="#8A8A82"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            className="text-[13px] font-normal text-foreground"
            style={{fontFamily: "Inter-Regular", minHeight: 56, padding: 0, backgroundColor: "transparent" }}
          />
        </View>

        <Pressable
          className="flex-row items-center justify-center gap-2 py-3.5 rounded-[14px]"
          style={({ pressed }) => ({
            backgroundColor: "#FF5A1F",
            opacity: pressed ? 0.92 : 1,
          })}
        >
          <StyledFeather name="send" size={16} className="text-background" />
          <Text className="text-[13px] font-semibold text-background" style={{fontFamily: "Inter-SemiBold"}}>
            Submit Request
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default QuickApplyForm;
