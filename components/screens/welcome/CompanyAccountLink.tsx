import React from "react";
import { Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type CompanyAccountLinkProps = {
  onPress: () => void;
};

const CompanyAccountLink = ({ onPress }: CompanyAccountLinkProps) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="w-full h-11 mt-3 flex-row items-center justify-center gap-2"
    >
      <StyledFeather
        name="briefcase"
        size={16}
        className="text-muted-foreground"
      />
      <Text className="text-sm font-medium text-muted-foreground" style={{fontFamily: "Inter-Medium"}}>
        I have a company account
      </Text>
    </Pressable>
  );
};

export default CompanyAccountLink;
