import React from "react";
import { View, Text } from "react-native";
import { RESOURCES } from "./data";
import ResourceCard from "./ResourceCard";

const ResourcesSection = () => {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <Text style={{ fontSize: 18 }}>📚</Text>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 16,
            color: "#1F2937",
          }}
        >
          Resources For You
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginHorizontal: -6,
        }}
      >
        {RESOURCES.map((resource) => (
          <View
            key={resource.id}
            style={{
              width: "50%",
              paddingHorizontal: 6,
              marginBottom: 12,
            }}
          >
            <ResourceCard resource={resource} />
          </View>
        ))}
      </View>
    </View>
  );
};

export default ResourcesSection;
