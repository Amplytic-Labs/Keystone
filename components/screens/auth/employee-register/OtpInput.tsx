import React, { useRef, type ComponentRef } from "react";
import { View, TextInput } from "react-native";
import { useThemeColor } from "heroui-native";

type OtpInputProps = {
  value: string[];
  onChange: (otp: string[]) => void;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
};

const OTP_LENGTH = 6;

type TextInputInstance = ComponentRef<typeof TextInput>;

const OtpInput = ({
  value,
  onChange,
  activeIndex,
  onActiveIndexChange,
}: OtpInputProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const refs = useRef<Array<TextInputInstance | null>>([]);

  const handleChange = (index: number, text: string) => {
    if (!/^\d*$/.test(text)) return;
    const digit = text.slice(-1);
    const next = [...value];
    next[index] = digit;
    onChange(next);
    if (digit && index < OTP_LENGTH - 1) {
      onActiveIndexChange(index + 1);
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: any) => {
    if (e.nativeEvent.key === "Backspace" && !value[index] && index > 0) {
      onActiveIndexChange(index - 1);
      refs.current[index - 1]?.focus();
    }
  };

  return (
    <View className="flex-row justify-center gap-2">
      {Array.from({ length: OTP_LENGTH }).map((_, index) => {
        const isActive = activeIndex === index;
        return (
          <TextInput
            key={index}
            ref={(ref) => {
              refs.current[index] = ref;
            }}
            value={value[index] || ""}
            onChangeText={(text) => handleChange(index, text)}
            onKeyPress={(e) => handleKeyDown(index, e)}
            onFocus={() => onActiveIndexChange(index)}
            keyboardType="numeric"
            maxLength={1}
            className="w-12 h-12 rounded-xl text-center"
            style={{
              backgroundColor: surface,
              borderWidth: 2,
              borderColor: isActive ? "#FF5A1F" : "#E3E0D7",
              fontSize: 20,
              fontFamily: "Inter-Bold",
              fontWeight: "700",
              color: foreground,
            }}
          />
        );
      })}
    </View>
  );
};

export default OtpInput;
