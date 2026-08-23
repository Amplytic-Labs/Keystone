import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type PasswordFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  focused: boolean;
  showPassword: boolean;
  onTogglePassword: () => void;
  placeholder?: string;
};

const PasswordField = ({
  value,
  onChangeText,
  onFocus,
  onBlur,
  focused,
  showPassword,
  onTogglePassword,
  placeholder = "••••••••",
}: PasswordFieldProps) => {
  return (
    <View className="flex-col gap-2">
      <Text className="text-[13px] font-semibold text-foreground tracking-[0.3px] pl-1" style={{fontFamily: "Inter-SemiBold"}}>
        Password
      </Text>
      <View
        className="h-[54px] flex-row items-center pl-[18px] pr-3 bg-surface rounded-2xl"
        style={{
          borderWidth: 2,
          borderColor: focused ? "#FF5A1F" : "#E3E0D7",
        }}
      >
        <StyledFeather
          name="lock"
          size={18}
          className={focused ? "text-accent" : "text-muted-foreground"}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          className="flex-1 ml-3 text-[15px] text-foreground"
          placeholderTextColor="#C4C4BE"
          selectionColor="#FF5A1F"
        />
        <Pressable
          onPress={onTogglePassword}
          hitSlop={8}
          className="w-[34px] h-[34px] rounded-[10px] items-center justify-center"
          style={{
            backgroundColor: showPassword ? "rgba(255, 90, 31, 0.15)" : "transparent",
          }}
        >
          <StyledFeather
            name={showPassword ? "eye-off" : "eye"}
            size={18}
            className={showPassword ? "text-foreground" : "text-muted-foreground"}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default PasswordField;
