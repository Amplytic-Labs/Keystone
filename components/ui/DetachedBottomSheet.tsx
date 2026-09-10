import React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { BottomSheet } from "@expo/ui";

export interface DetachedBottomSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function DetachedBottomSheet({
  isOpen,
  onOpenChange,
  children,
  style,
}: DetachedBottomSheetProps) {
  return (
    <BottomSheet
      isPresented={isOpen}
      onDismiss={() => onOpenChange(false)}
      showDragIndicator
    >
      <View style={[{ flex: 1 }, style]}>{children}</View>
    </BottomSheet>
  );
}

export default DetachedBottomSheet;
