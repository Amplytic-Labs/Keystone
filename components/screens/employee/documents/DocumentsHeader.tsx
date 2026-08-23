import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { Button, useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type DocumentsHeaderProps = {
  onBackPress: () => void;
  onUploadPress: () => void;
};

const DocumentsHeader = ({ onBackPress, onUploadPress }: DocumentsHeaderProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <BackButton onPress={onBackPress} />
        <Text
          style={{
            marginLeft: 12,
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 30,
            lineHeight: 36,
            color: foreground,
            letterSpacing: -0.75,
          }}
        >
          Documents
        </Text>
      </View>
      <Button
        onPress={onUploadPress}
        size="sm"
        className="rounded-[20px] px-5 py-3 bg-accent"
        animation={false}
      >
        <StyledFeather name="plus" size={18} color="#FFFFFF" />
        <Button.Label
          className="text-white font-semibold"
          style={{ fontFamily: "Inter-SemiBold", fontSize: 14, marginLeft: 8 }}
        >
          Upload
        </Button.Label>
      </Button>
    </View>
  );
};

export default DocumentsHeader;
