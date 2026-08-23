import React from "react";
import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { KeystoneLogo } from "@/components/common/KeystoneLogo";

const HeroMark = () => {
  return (
    <View className="items-center justify-center mb-10">
      <View style={{ width: 220, height: 220, position: "relative" }}>
        <View
          style={{
            position: "absolute",
            top: -10,
            right: -10,
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "rgba(255, 90, 31, 0.16)",
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -14,
            left: -14,
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: "rgba(255, 90, 31, 0.10)",
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 32,
            left: -22,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: "rgba(255, 90, 31, 0.22)",
          }}
        />

        <View
          style={{
            width: 220,
            height: 220,
            borderRadius: 110,
            overflow: "hidden",
          }}
        >
          <LinearGradient
            colors={["#FF5A1F", "#FF8A5C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            <View
              style={{
                position: "absolute",
                top: -34,
                right: -34,
                width: 130,
                height: 130,
                borderRadius: 65,
                backgroundColor: "rgba(255, 255, 255, 0.14)",
              }}
            />
            <View
              style={{
                position: "absolute",
                bottom: -24,
                left: -24,
                width: 110,
                height: 110,
                borderRadius: 55,
                backgroundColor: "rgba(255, 255, 255, 0.08)",
              }}
            />

            <KeystoneLogo size={84} />
          </LinearGradient>
        </View>
      </View>
    </View>
  );
};

export default HeroMark;
