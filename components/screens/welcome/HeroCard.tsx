import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export type Slide = {
  title: string;
  subtitle: string;
  description: string;
  emoji: string;
  gradient: readonly [string, string];
};

type HeroCardProps = {
  slide: Slide;
  totalSlides: number;
  currentSlide: number;
};

const HeroCard = ({ slide, totalSlides, currentSlide }: HeroCardProps) => {
  return (
    <View className="w-full h-[260px] rounded-[28px] overflow-hidden mb-9">
      <LinearGradient
        colors={[slide.gradient[0], slide.gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <View
          style={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 160,
            height: 160,
            borderRadius: 80,
            backgroundColor: "rgba(255, 255, 255, 0.12)",
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -30,
            left: -30,
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "rgba(255, 255, 255, 0.08)",
          }}
        />

        <Text style={{ fontSize: 48, marginBottom: 12 }}>
          {slide.emoji}
        </Text>

        <Text
          style={{
            fontSize: 22,
            fontWeight: "700",
            color: "#FFFFFF",
            letterSpacing: -0.5,
          }}
        >
          Keystone
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: "rgba(255, 255, 255, 0.7)",
            marginTop: 6,
            letterSpacing: 0.5,
            textTransform: "uppercase",
            fontWeight: "500",
          }}
        >
          Human Resource Management
        </Text>

        <View className="flex-row gap-1.5 mt-6">
          {Array.from({ length: totalSlides }).map((_, i) => (
            <View
              key={i}
              style={{
                width: i === currentSlide ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor:
                  i === currentSlide ? "#FFFFFF" : "rgba(255, 255, 255, 0.35)",
              }}
            />
          ))}
        </View>
      </LinearGradient>
    </View>
  );
};

export default HeroCard;
