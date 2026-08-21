import React from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Announcement } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type AnnouncementsSectionProps = {
  announcements: Announcement[];
  draft: string;
  onDraftChange: (value: string) => void;
  onPost: () => void;
};

const AnnouncementsSection = ({
  announcements,
  draft,
  onDraftChange,
  onPost,
}: AnnouncementsSectionProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const canPost = draft.trim().length > 0;
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 16,
            color: foreground,
          }}
        >
          Announcements
        </Text>
        <StyledFeather name="speaker" size={16} color="#8A8A82" />
      </View>

      <View
        style={{
          backgroundColor: surface,
          borderRadius: 12,
          padding: 16,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            marginBottom: 16,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: border,
          }}
        >
          <TextInput
            value={draft}
            onChangeText={onDraftChange}
            placeholder="Post an announcement..."
            placeholderTextColor="#8A8A82"
            style={{
              flex: 1,
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: foreground,
              backgroundColor: background,
              borderRadius: 10,
              paddingHorizontal: 12,
              paddingVertical: 8,
            }}
          />
          <Pressable
            onPress={onPost}
            disabled={!canPost}
            hitSlop={6}
            style={({ pressed }) => ({
              opacity: !canPost ? 0.4 : pressed ? 0.85 : 1,
            })}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "#FF5A1F",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather name="send" size={16} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>

        <View>
          {announcements.map((announcement) => (
            <View
              key={announcement.id}
              style={{
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: border,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 14,
                  color: foreground,
                  lineHeight: 20,
                }}
              >
                {announcement.text}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: mutedForeground,
                  marginTop: 4,
                }}
              >
                {announcement.time}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default AnnouncementsSection;
