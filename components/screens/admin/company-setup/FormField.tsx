import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Select } from "heroui-native";
import type { ComponentProps } from "react";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type SelectOption = {
  value: string;
  label: string;
};

type FormFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  iconName?: IconName;
  keyboardType?: "default" | "email-address" | "phone-pad" | "numeric";
  secureTextEntry?: boolean;
  filled?: boolean;
  trailingIcon?: "check" | "alert" | null;
  trailingIconColor?: string;
  rightAction?: React.ReactNode;
  caption?: React.ReactNode;
};

const FormField = ({
  label,
  value,
  onChangeText,
  placeholder,
  iconName,
  keyboardType = "default",
  secureTextEntry = false,
  filled,
  trailingIcon,
  trailingIconColor,
  rightAction,
  caption,
}: FormFieldProps) => {
  const border = filled ? "#FF5A1F" : "transparent";
  const boxShadow = filled
    ? "0 0 0 1px #FF5A1F"
    : "0 0 0 1px #E3E0D7";

  return (
    <View style={{ flexDirection: "column", gap: 8 }}>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 13,
          color: "#0E0F0C",
          letterSpacing: 0.6,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          height: 52,
          paddingHorizontal: 18,
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          borderWidth: 2,
          borderColor: border,
          shadowColor: "#000",
          shadowOpacity: 0,
          shadowRadius: 0,
          shadowOffset: { width: 0, height: 0 },
          elevation: 0,
        }}
      >
        {iconName && (
          <StyledFeather name={iconName} size={18} color="#8A8A82" />
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#C4C4BE"
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          style={{
            flex: 1,
            fontFamily: "Inter-Regular",
            fontSize: 15,
            color: "#0E0F0C",
            padding: 0,
          }}
        />
        {trailingIcon === "check" && (
          <StyledFeather name="check-circle" size={18} color={trailingIconColor ?? "#FF5A1F"} />
        )}
        {trailingIcon === "alert" && (
          <StyledFeather name="alert-circle" size={18} color={trailingIconColor ?? "#EF4444"} />
        )}
        {rightAction}
      </View>
      {caption}
    </View>
  );
};

export default FormField;

type DropdownFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  open: boolean;
  onToggle: () => void;
  options: string[];
  onSelect: (option: string) => void;
  filled?: boolean;
  leadingIcon?: IconName;
  renderOption?: (option: string, isSelected: boolean) => React.ReactNode;
};

export const DropdownField = ({
  label,
  value,
  placeholder = "Select...",
  open,
  onToggle,
  options,
  onSelect,
  filled,
  leadingIcon,
  renderOption,
}: DropdownFieldProps) => {
  const selectOptions: SelectOption[] = options.map((option) => ({
    value: option,
    label: option,
  }));
  const selectedOption: SelectOption | undefined = value
    ? { value, label: value }
    : undefined;

  return (
    <View style={{ flexDirection: "column", gap: 8 }}>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 13,
          color: "#0E0F0C",
          letterSpacing: 0.6,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
      <Select
        animation="disable-all"
        isOpen={open}
        onOpenChange={(isOpen) => {
          if (isOpen !== open) onToggle();
        }}
        value={selectedOption}
        onValueChange={(option) => {
          if (option) {
            onSelect((option as SelectOption).value);
          }
        }}
      >
        <Select.Trigger variant="unstyled">
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              height: 52,
              paddingHorizontal: 18,
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              borderWidth: 2,
              borderColor: filled ? "#FF5A1F" : "transparent",
            }}
          >
            <View
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              {leadingIcon && (
                <StyledFeather name={leadingIcon} size={18} color="#8A8A82" />
              )}
              <Select.Value
                placeholder={placeholder}
                className="text-[15px] text-foreground"
              />
            </View>
            <Select.TriggerIndicator />
          </View>
        </Select.Trigger>
        <Select.Portal>
          <Select.Overlay />
          <Select.Content presentation="popover" width="trigger" placement="bottom">
            {selectOptions.map((option, idx) => {
              const isSelected = option.value === value;
              const isLast = idx === selectOptions.length - 1;
              return (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  label={option.label}
                >
                  {renderOption ? (
                    renderOption(option.value, isSelected)
                  ) : (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingVertical: 14,
                        paddingHorizontal: 4,
                        backgroundColor: isSelected ? "#FFF5ED" : "transparent",
                        borderBottomWidth: isLast ? 0 : 1,
                        borderBottomColor: "#F4F2EC",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 15,
                          color: "#0E0F0C",
                        }}
                      >
                        {option.label}
                      </Text>
                      {isSelected && (
                        <StyledFeather name="check" size={16} color="#FF5A1F" />
                      )}
                    </View>
                  )}
                  <Select.ItemIndicator />
                </Select.Item>
              );
            })}
          </Select.Content>
        </Select.Portal>
      </Select>
    </View>
  );
};
