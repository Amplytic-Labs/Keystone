import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type DemoMenuLinkProps = {
  onPress: () => void;
};

const DemoMenuLink = ({ onPress }: DemoMenuLinkProps) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      className="self-center flex-row items-center gap-1.5 py-2 px-3"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <StyledFeather
        name="grid"
        size={12}
        className="text-muted-foreground"
      />
      <Text className="text-[11px] font-medium text-muted-foreground tracking-[0.3px]" style={{fontFamily: "Inter-Medium"}}>
        Demo Menu
      </Text>
      <StyledFeather
        name="chevron-right"
        size={11}
        className="text-muted-foreground"
      />
    </Pressable>
  );
};

export default DemoMenuLink;
