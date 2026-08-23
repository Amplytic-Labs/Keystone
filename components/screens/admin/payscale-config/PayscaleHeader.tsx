import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Popover, useThemeColor } from "heroui-native";
import { BackButton } from "@/components/common/BackButton";

const StyledFeather = withUniwind(Feather);

type PayscaleHeaderProps = {
  onBack: () => void;
  onSettings: () => void;
};

const PayscaleHeader = ({ onBack, onSettings }: PayscaleHeaderProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
          <BackButton onPress={onBack} />
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 24,
                  color: foreground,
                  letterSpacing: -0.5,
                  lineHeight: 28,
                }}
                numberOfLines={1}
              >
                Payscale & Compensation
              </Text>
              <Popover animation="disable-all">
                <Popover.Trigger asChild>
                  <Pressable hitSlop={8} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        backgroundColor: background,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <StyledFeather name="info" size={13} color="#8A8A82" />
                    </View>
                  </Pressable>
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Overlay />
                  <Popover.Content
                    presentation="popover"
                    width={280}
                    placement="bottom"
                    className="gap-2 p-4"
                  >
                    <Popover.Title className="text-sm">About payscale config</Popover.Title>
                    <Popover.Description className="text-xs text-muted-foreground">
                      Define pay grades, salary structures per department, and statutory deductions. Changes apply to all future payroll runs.
                    </Popover.Description>
                  </Popover.Content>
                </Popover.Portal>
              </Popover>
            </View>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                lineHeight: 16,
              }}
              numberOfLines={1}
            >
              Configure salary structures and pay grades
            </Text>
          </View>
        </View>
        <Pressable
          onPress={onSettings}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: surface,
            borderWidth: 1,
            borderColor: border,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          })}
        >
          <StyledFeather name="sliders" size={20} color="#0E0F0C" />
        </Pressable>
      </View>
    </View>
  );
};

export default PayscaleHeader;
