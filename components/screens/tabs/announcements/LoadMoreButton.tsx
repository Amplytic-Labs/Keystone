import React from "react";
import { Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type LoadMoreButtonProps = {
  onPress: () => void;
};

const LoadMoreButton = ({ onPress }: LoadMoreButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="w-full h-11 flex-row items-center justify-center gap-1.5"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <Text className="text-[14px] font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>
        Load more announcements
      </Text>
      <StyledFeather name="chevron-right" size={16} className="text-accent" />
    </Pressable>
  );
};

export default LoadMoreButton;
