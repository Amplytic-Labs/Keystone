import React from "react";
import { View, Text, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type EmailFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  focused: boolean;
  placeholder?: string;
};

const EmailField = ({
  value,
  onChangeText,
  onFocus,
  onBlur,
  focused,
  placeholder = "you@company.com",
}: EmailFieldProps) => {
  return (
    <View className="flex-col gap-2">
      <Text className="text-[13px] font-semibold text-foreground tracking-[0.3px] pl-1" style={{fontFamily: "Inter-SemiBold"}}>
        Email Address
      </Text>
      <View
        className="h-[54px] flex-row items-center pl-[18px] pr-4 bg-surface rounded-2xl"
        style={{
          borderWidth: 2,
          borderColor: focused ? "#FF5A1F" : "#E3E0D7",
        }}
      >
        <StyledFeather
          name="mail"
          size={18}
          className={focused ? "text-accent" : "text-muted-foreground"}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          inputMode="email"
          className="flex-1 ml-3 text-[15px] text-foreground"
          placeholderTextColor="#C4C4BE"
          selectionColor="#FF5A1F"
        />
      </View>
    </View>
  );
};

export default EmailField;
