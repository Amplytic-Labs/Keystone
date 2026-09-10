import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { RadioGroup, Radio, Label, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type StarRatingRadioProps = {
  value?: number | null;
  onChange: (rating: number) => void;
  size?: number;
  readonly?: boolean;
};

const groupStyle: ViewStyle = {
  flexDirection: "row",
  gap: 2,
  alignItems: "center",
};

const StarRatingRadio = ({
  value,
  onChange,
  size = 16,
  readonly = false,
}: StarRatingRadioProps) => {
  const accent = useThemeColor("accent");
  const currentValue = value != null ? value.toString() : "";

  if (readonly) {
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <StyledFeather
          name="star"
          size={size}
          color={value ? "#FF5A1F" : "#D4D2CA"}
        />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 11,
            color: accent,
          }}
        >
          {value != null ? value.toFixed(1) : "—"}
        </Text>
      </View>
    );
  }

  return (
    <RadioGroup
      value={currentValue}
      onValueChange={(next: string) => onChange(Number(next))}
      style={groupStyle}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = (value ?? 0) >= star;
        return (
          <RadioGroup.Item key={star} value={star.toString()}>
            <Label style={{ display: "none" }}>{star}</Label>
            <Radio animation="disable-all">
              <Radio.Indicator>
                <StyledFeather
                  name="star"
                  size={size}
                  color={isFilled ? "#FF5A1F" : "#D4D2CA"}
                />
              </Radio.Indicator>
            </Radio>
          </RadioGroup.Item>
        );
      })}
    </RadioGroup>
  );
};

export default StarRatingRadio;
