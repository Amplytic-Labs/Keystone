import React from "react";
import { View, Image, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const AVATAR_URI =
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face";

type AvatarWithEditProps = {
  onEdit?: () => void;
};

export function AvatarWithEdit({ onEdit }: AvatarWithEditProps) {
  return (
    <View className="w-24 h-24 mb-4 relative">
      <View
        className="w-24 h-24 rounded-full overflow-hidden bg-surface-secondary border-accent"
        style={{ borderWidth: 4 }}
      >
        <Image
          source={{ uri: AVATAR_URI }}
          className="w-full h-full"
          resizeMode="cover"
        />
      </View>
      <Pressable
        onPress={onEdit}
        hitSlop={8}
        className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-foreground items-center justify-center"
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <StyledFeather name="edit-3" size={14} className="text-background" />
      </Pressable>
    </View>
  );
}

export default AvatarWithEdit;
