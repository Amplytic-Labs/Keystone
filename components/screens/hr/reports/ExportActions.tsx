import React from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ExportActionsProps = {
  onExportCsv: () => void;
  onShare?: () => void;
}

const ExportActions = ({ onExportCsv, onShare }: ExportActionsProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      <Pressable
        onPress={onExportCsv}
        style={({ pressed }) => ({
          flex: 1,
          opacity: pressed ? 0.9 : 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: "#0E0F0C",
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 20,
        })}
      >
        <StyledFeather name="file-text" size={18} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          Export CSV
        </Text>
      </Pressable>

      <Pressable
        onPress={onShare}
        style={({ pressed }) => ({
          flex: 1,
          opacity: pressed ? 0.9 : 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: surface,
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderWidth: 1,
          borderColor: border,
        })}
      >
        <StyledFeather name="share-2" size={18} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          Share
        </Text>
      </Pressable>
    </View>
  );
};

export default ExportActions;
