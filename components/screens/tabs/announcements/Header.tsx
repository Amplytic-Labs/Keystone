import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBellPress: () => void;
};

const Header = ({ onBellPress }: HeaderProps) => {
  return (
    <View style={{ paddingTop: 12, paddingBottom: 16, paddingHorizontal: 20 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 30,
              color: "#0E0F0C",
              lineHeight: 36,
              letterSpacing: -0.75,
              marginBottom: 4,
            }}
          >
            Announcements
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: "#8A8A82",
            }}
          >
            Stay updated with company news
          </Text>
        </View>

        <Pressable
          onPress={onBellPress}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: "#FFFFFF",
              borderWidth: 1,
              borderColor: "#E3E0D7",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="bell" size={18} color="#0E0F0C" />
            <View
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: "#FF5A1F",
              }}
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default Header;
