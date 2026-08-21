import React, { useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const CheckInCard = () => {
  const accent = useThemeColor("accent");
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<Date | null>(null);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateCurrentTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const mins = now.getMinutes();
      const period = hours >= 12 ? "PM" : "AM";
      const displayHours = hours % 12 || 12;
      const displayMins = mins.toString().padStart(2, "0");
      setCurrentTime(`${displayHours}:${displayMins} ${period}`);
    };
    updateCurrentTime();
    const interval = setInterval(updateCurrentTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date) => {
    const hours = date.getHours();
    const mins = date.getMinutes();
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    const displayMins = mins.toString().padStart(2, "0");
    return `${displayHours}:${displayMins} ${period}`;
  };

  const getWorkHours = () => {
    if (!checkInTime) return "0h 0m";
    const diff = Date.now() - checkInTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${mins}m`;
  };

  const handleCheckInOut = () => {
    if (!isCheckedIn) {
      setCheckInTime(new Date());
      setIsCheckedIn(true);
    } else {
      setCheckInTime(null);
      setIsCheckedIn(false);
    }
  };

  const displayTime = checkInTime ? formatTime(checkInTime) : currentTime || "--:--";

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 28,
          padding: 24,
          gap: 20,
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              letterSpacing: 2,
              color: "rgba(244, 242, 236, 0.5)",
            }}
          >
            TODAY
          </Text>
          <Pressable
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "rgba(244, 242, 236, 0.15)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather
                name="clock"
                size={16}
                color="rgba(244, 242, 236, 0.5)"
              />
            </View>
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 12 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 42,
              lineHeight: 48,
              color: accent,
            }}
          >
            {displayTime}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: isCheckedIn ? "#FFFFFF" : "rgba(244, 242, 236, 0.4)",
            }}
          >
            {isCheckedIn ? "Checked-in" : "Check-in"}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View
            style={{
              flex: 1,
              borderTopWidth: 1,
              borderTopColor: isCheckedIn
                ? "rgba(244, 242, 236, 0.15)"
                : "rgba(244, 242, 236, 0.2)",
              borderStyle: isCheckedIn ? "solid" : "dashed",
            }}
          />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: isCheckedIn
                ? "rgba(244, 242, 236, 0.6)"
                : "rgba(244, 242, 236, 0.25)",
            }}
          >
            Check-out
          </Text>
          <View
            style={{
              flex: 1,
              borderTopWidth: 1,
              borderTopColor: isCheckedIn
                ? "rgba(244, 242, 236, 0.15)"
                : "rgba(244, 242, 236, 0.2)",
              borderStyle: isCheckedIn ? "solid" : "dashed",
            }}
          />
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                letterSpacing: 1.5,
                color: "rgba(244, 242, 236, 0.4)",
                marginBottom: 4,
              }}
            >
              WORK HOURS
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 22,
                lineHeight: 28,
                color: "#FFFFFF",
              }}
            >
              {getWorkHours()}
            </Text>
          </View>

          <Pressable
            onPress={handleCheckInOut}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                backgroundColor: isCheckedIn ? "transparent" : "#FFFFFF",
                borderWidth: isCheckedIn ? 1 : 0,
                borderColor: isCheckedIn ? "#FF5A1F" : "transparent",
                borderRadius: 12,
                paddingVertical: 10,
                paddingHorizontal: 20,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: isCheckedIn ? "#FF5A1F" : "#0E0F0C",
                }}
              >
                {isCheckedIn ? "Check Out" : "Check In"}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default CheckInCard;
