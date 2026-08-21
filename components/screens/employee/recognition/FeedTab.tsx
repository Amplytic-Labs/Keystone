import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import RecognitionCard from "./RecognitionCard";
import { RECOGNITIONS } from "./data";

const StyledFeather = withUniwind(Feather);

type FeedTabProps = {
  likedIds: Set<number>;
  onLikeToggle: (id: number) => void;
  onLoadMore?: () => void;
};

const FeedTab = ({ likedIds, onLikeToggle, onLoadMore }: FeedTabProps) => {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20, gap: 14 }}>
      <View style={{ marginBottom: 0 }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 18,
            color: "#0E0F0C",
          }}
        >
          Recent Celebrations
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: "#8A8A82",
            marginTop: 2,
          }}
        >
          See what your teammates are up to!
        </Text>
      </View>

      {RECOGNITIONS.map((recognition) => (
        <RecognitionCard
          key={recognition.id}
          recognition={recognition}
          isLiked={likedIds.has(recognition.id)}
          onLikeToggle={onLikeToggle}
        />
      ))}

      <Pressable
        onPress={onLoadMore}
        hitSlop={8}
        style={({ pressed }) => ({
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FF5A1F",
          }}
        >
          Load more celebrations
        </Text>
        <StyledFeather name="chevron-right" size={16} color="#FF5A1F" />
      </Pressable>
    </View>
  );
};

export default FeedTab;
