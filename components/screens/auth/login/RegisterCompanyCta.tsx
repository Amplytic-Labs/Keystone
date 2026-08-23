import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type RegisterCompanyCtaProps = {
  onRegisterCompany: () => void;
};

const RegisterCompanyCta = ({ onRegisterCompany }: RegisterCompanyCtaProps) => {
  return (
    <View
      className="p-[18px] rounded-2xl mb-5"
      style={{
        backgroundColor: "rgba(14, 15, 12, 0.03)",
        borderWidth: 1,
        borderColor: "rgba(14, 15, 12, 0.06)",
      }}
    >
      <Text className="text-[13px] text-muted-foreground mb-3" style={{ lineHeight: 18 }}>
        Don't have an account for your company?
      </Text>
      <Pressable
        onPress={onRegisterCompany}
        className="w-full h-[46px] rounded-[14px] bg-foreground flex-row items-center justify-center gap-2"
        style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
      >
        <StyledFeather name="briefcase" size={16} className="text-accent" />
        <Text className="text-sm font-semibold text-background" style={{fontFamily: "Inter-SemiBold"}}>Register Company</Text>
      </Pressable>
    </View>
  );
};

export default RegisterCompanyCta;
