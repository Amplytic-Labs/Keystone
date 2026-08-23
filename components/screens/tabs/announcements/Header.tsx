import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Popover, useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const DATE_FILTERS = [
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
];

type HeaderProps = {
  onBellPress: () => void;
  onDateFilterChange?: (filterId: string) => void;
};

const Header = ({ onBellPress, onDateFilterChange }: HeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const [activeDateFilter, setActiveDateFilter] = useState("all");

  return (
    <View style={{ paddingTop: 12, paddingBottom: 16, paddingHorizontal: 20 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 30,
              color: foreground,
              lineHeight: 36,
              letterSpacing: -0.75,
              marginBottom: 4,
            }}
          >
            Announcements
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: mutedForeground,
            }}
          >
            Stay updated with company news
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Popover animation="disable-all">
            <Popover.Trigger asChild>
              <Pressable hitSlop={8} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    backgroundColor: surface,
                    borderWidth: 1,
                    borderColor: border,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <StyledFeather name="sliders" size={18} color="#0E0F0C" />
                </View>
              </Pressable>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Overlay />
              <Popover.Content
                presentation="popover"
                width={240}
                placement="bottom"
                className="gap-2 p-3"
              >
                <Popover.Title className="text-sm">Filter by date</Popover.Title>
                {DATE_FILTERS.map((filter) => {
                  const isActive = activeDateFilter === filter.id;
                  return (
                    <Pressable
                      key={filter.id}
                      onPress={() => {
                        setActiveDateFilter(filter.id);
                        onDateFilterChange?.(filter.id);
                      }}
                      hitSlop={4}
                      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          borderRadius: 10,
                          backgroundColor: isActive ? "#0E0F0C" : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                            fontSize: 13,
                            color: isActive ? "#FFFFFF" : "#0E0F0C",
                          }}
                        >
                          {filter.label}
                        </Text>
                        {isActive && <StyledFeather name="check" size={14} color="#FFFFFF" />}
                      </View>
                    </Pressable>
                  );
                })}
              </Popover.Content>
            </Popover.Portal>
          </Popover>

          <Pressable
            onPress={onBellPress}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                backgroundColor: surface,
                borderWidth: 1,
                borderColor: border,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather name="bell" size={18} color="#0E0F0C" />
              <View
                style={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: "#FF5A1F",
                }}
              />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default Header;
