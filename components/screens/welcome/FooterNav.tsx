import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type FooterNavProps = {
  totalSlides: number;
  currentSlide: number;
  onSlideChange: (index: number) => void;
  onSkip: () => void;
  onGetStarted: () => void;
};

const FooterNav = ({
  totalSlides,
  currentSlide,
  onSlideChange,
  onSkip,
  onGetStarted,
}: FooterNavProps) => {
  const isLastSlide = currentSlide === totalSlides - 1;

  return (
    <View className="flex-col items-center gap-4 pb-10">
      <View className="flex-row gap-2 items-center">
        {Array.from({ length: totalSlides }).map((_, index) => (
          <Pressable
            key={index}
            onPress={() => onSlideChange(index)}
            hitSlop={8}
            style={{
              width: currentSlide === index ? 32 : 10,
              height: 10,
              borderRadius: 5,
              backgroundColor:
                currentSlide === index ? "#0E0F0C" : "#DDDCCB",
            }}
          />
        ))}
      </View>

      <View className="flex-row justify-between items-center w-full">
        <Pressable onPress={onSkip} hitSlop={8} className="px-3 py-2">
          <Text className="text-[13px] font-medium text-muted-foreground">
            Skip
          </Text>
        </Pressable>

        {!isLastSlide && (
          <Pressable
            onPress={() => onSlideChange(Math.min(currentSlide + 1, totalSlides - 1))}
            hitSlop={8}
            className="px-3 py-2 flex-row items-center gap-1"
          >
            <Text className="text-[13px] font-semibold text-foreground">
              Next
            </Text>
            <StyledFeather
              name="chevron-right"
              size={14}
              className="text-foreground"
            />
          </Pressable>
        )}

        {isLastSlide && (
          <Pressable onPress={onGetStarted} hitSlop={8} className="px-3 py-2 flex-row items-center gap-1">
            <Text className="text-[13px] font-semibold text-accent">
              Get Started
            </Text>
            <StyledFeather
              name="chevron-right"
              size={14}
              className="text-accent"
            />
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default FooterNav;
