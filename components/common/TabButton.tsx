import React, { type ComponentProps } from "react";
import { Text, Pressable } from "react-native";
import { type TabTriggerSlotProps } from "expo-router/ui";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type TabButtonProps = TabTriggerSlotProps & {
  icon: IconName;
  label: string;
};

const TabButton = ({ icon, label, isFocused, ...props }: TabButtonProps) => {
  const bgOverlayStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isFocused ? 1 : 0, { duration: 220 }),
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isFocused ? 1 : 0.4, { duration: 200 }),
  }));

  return (
    <Pressable {...props} className="flex-1 items-center justify-center">
      <Animated.View
        layout={LinearTransition.duration(220)}
        className="relative overflow-hidden flex-row items-center h-10 px-3.5 rounded-full"
      >
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            },
            bgOverlayStyle,
          ]}
          className="bg-accent"
        />
        <Animated.View
          style={contentStyle}
          className="flex-row items-center gap-1.5"
        >
          <StyledFeather name={icon} size={20} className="text-background" />
          {isFocused && (
            <Animated.Text
              entering={FadeIn.duration(180)}
              exiting={FadeOut.duration(120)}
              className="text-xs font-semibold text-background"
            >
              {label}
            </Animated.Text>
          )}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

export default TabButton;
