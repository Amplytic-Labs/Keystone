import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ExpiringDocument = {
  color: string;
  text: string;
};

type ExpiringDocumentsCardProps = {
  documents: ExpiringDocument[];
  onReview: () => void;
};

const ExpiringDocumentsCard = ({
  documents,
  onReview,
}: ExpiringDocumentsCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: "rgba(255, 90, 31, 0.20)",
        backgroundColor: "rgba(255, 90, 31, 0.06)",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: "rgba(255, 90, 31, 0.10)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="file-text" size={16} color="#EA580C" />
        </View>
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              Expiring Documents
            </Text>
            <StyledFeather name="alert-triangle" size={14} color="#F97316" />
          </View>

          <View style={{ gap: 4, marginBottom: 12 }}>
            {documents.map((doc, idx) => (
              <View
                key={idx}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: doc.color,
                  }}
                />
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: mutedForeground,
                  }}
                >
                  {doc.text}
                </Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={onReview}
            hitSlop={6}
            style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 12,
                  color: "#EA580C",
                }}
              >
                Review Documents
              </Text>
              <StyledFeather name="arrow-right" size={14} color="#EA580C" />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default ExpiringDocumentsCard;
