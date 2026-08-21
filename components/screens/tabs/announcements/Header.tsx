import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  onBackPress: () => void;
  onBellPress: () => void;
};

const Header = ({ onBackPress, onBellPress }: HeaderProps) => {
  return (
    <View className="pt-3 pb-4 px-6 flex-row justify-between items-start">
      <View className="flex-row items-center gap-3 flex-1">
        <Pressable
          onPress={onBackPress}
          hitSlop={8}
          className="w-11 h-11 rounded-xl bg-surface items-center justify-center"
          style={({ pressed }) => ({
            opacity: pressed ? 0.85 : 1,
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 4,
          })}
        >
          <StyledFeather name="arrow-left" size={20} className="text-foreground" />
        </Pressable>

        <View className="flex-1">
          <Text
            className="text-[30px] font-bold text-foreground"
            style={{ lineHeight: 36, letterSpacing: -0.5, marginBottom: 4 }}
          >
            Announcements
          </Text>
          <Text className="text-[14px] text-muted-foreground">
            Stay updated with company news
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onBellPress}
        hitSlop={8}
        className="w-[42px] h-[42px] rounded-[14px] bg-surface border border-border items-center justify-center"
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <StyledFeather name="bell" size={18} className="text-foreground" />
        <View className="absolute top-2 right-2 w-2 h-2 rounded-full bg-accent" />
      </Pressable>
    </View>
  );
};

export default Header;
