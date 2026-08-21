import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

export type QuickLink = {
  label: string;
  route: string;
  icon: IconName;
  badge?: string;
};

type QuickLinksProps = {
  links: QuickLink[];
  onNavigate: (route: string) => void;
};

const QuickLinks = ({ links, onNavigate }: QuickLinksProps) => {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {links.map((link) => (
        <Pressable
          key={link.route}
          onPress={() => onNavigate(link.route)}
          style={({ pressed }) => ({
            width: "48%",
            flexGrow: 1,
            flexBasis: 0,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 14,
            gap: 10,
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: "#EBE8E0",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={link.icon} size={18} color="#0E0F0C" />
          </View>
          <View>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: "#0E0F0C" }}>
              {link.label}
            </Text>
            {link.badge && (
              <Text style={{ fontFamily: "Inter-Medium", fontSize: 11, color: "#FF5A1F", marginTop: 2 }}>
                {link.badge}
              </Text>
            )}
          </View>
        </Pressable>
      ))}
    </View>
  );
};

export default QuickLinks;
