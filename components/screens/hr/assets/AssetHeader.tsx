import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";

const StyledFeather = withUniwind(Feather);

type AssetHeaderProps = {
  onBack: () => void;
  onAddAsset?: () => void;
  showAddButton: boolean;
};

const AssetHeader = ({ onBack, onAddAsset, showAddButton }: AssetHeaderProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20, gap: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <BackButton onPress={onBack} />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              color: "#0E0F0C",
              lineHeight: 30,
              letterSpacing: -0.5,
            }}
          >
            Assets
          </Text>
        </View>

        {showAddButton && (
          <Pressable
            onPress={onAddAsset}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingVertical: 10,
              paddingHorizontal: 18,
              backgroundColor: "#0E0F0C",
              borderRadius: 24,
            })}
          >
            <StyledFeather name="plus" size={16} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#FFFFFF",
              }}
            >
              Add Asset
            </Text>
          </Pressable>
        )}
      </View>

      <Pressable
        style={({ pressed }) => ({
          opacity: pressed ? 0.85 : 1,
          height: 48,
          backgroundColor: "#EBE8E0",
          borderRadius: 24,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 18,
          gap: 12,
        })}
      >
        <StyledFeather name="search" size={18} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 15,
            color: "#8A8A82",
          }}
        >
          Search assets...
        </Text>
      </Pressable>
    </View>
  );
};

export default AssetHeader;
