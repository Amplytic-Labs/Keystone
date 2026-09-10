import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type RecruitmentHeaderProps = {
  onBack: () => void;
  onAddCandidate?: () => void;
  showAddButton: boolean;
};

const RecruitmentHeader = ({
  onBack,
  onAddCandidate,
  showAddButton,
}: RecruitmentHeaderProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <BackButton onPress={onBack} />
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 24,
            color: foreground,
            lineHeight: 30,
            letterSpacing: -0.5,
          }}
        >
          Recruitment
        </Text>
      </View>

      {showAddButton && (
        <Pressable
          onPress={onAddCandidate}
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
          <StyledFeather name="user-plus" size={16} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#FFFFFF",
            }}
          >
            Add Candidate
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default RecruitmentHeader;
