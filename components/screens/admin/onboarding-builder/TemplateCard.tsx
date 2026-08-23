import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { type Template } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TemplateCardProps = {
  template: Template;
  onEdit: (template: Template) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMore: () => void;
};

const TemplateCard = ({ template, onEdit, onDuplicate, onDelete, onMore }: TemplateCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const isActive = template.status === "active";
  const deptLabel = template.departments.includes("All") ? "All Depts" : template.departments.join(", ");

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: border,
        gap: 14,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 15,
                color: foreground,
                flexShrink: 1,
              }}
              numberOfLines={2}
            >
              {template.name}
            </Text>
            <View
              style={{
                backgroundColor: isActive ? "rgba(34, 197, 94, 0.1)" : "rgba(245, 158, 11, 0.1)",
                paddingVertical: 4,
                paddingHorizontal: 10,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: isActive ? "#22C55E" : "#F59E0B",
                  textTransform: "capitalize",
                }}
              >
                {template.status}
              </Text>
            </View>
          </View>
          {template.description ? (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: mutedForeground,
              }}
            >
              {template.description}
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={onMore}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: background,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="more-vertical" size={14} color="#8A8A82" />
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: 16, flexWrap: "wrap" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <StyledFeather name="clipboard" size={14} color="#8A8A82" />
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
            {template.tasksCount} tasks
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <StyledFeather name="clock" size={14} color="#8A8A82" />
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
            {template.duration} days
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <StyledFeather name="users" size={14} color="#8A8A82" />
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
            {deptLabel}
          </Text>
        </View>
        {template.usedCount > 0 && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <StyledFeather name="star" size={14} color="#FF5A1F" />
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 12, color: accent }}>
              Used {template.usedCount}x
            </Text>
          </View>
        )}
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={() => onEdit(template)}
          style={({ pressed }) => ({
            flex: 1,
            backgroundColor: "#0E0F0C",
            borderRadius: 12,
            paddingVertical: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: pressed ? 0.92 : 1,
          })}
        >
          <StyledFeather name="edit-3" size={14} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#FFFFFF",
            }}
          >
            Edit
          </Text>
        </Pressable>
        <Pressable
          onPress={onDuplicate}
          style={({ pressed }) => ({
            flex: 1,
            backgroundColor: background,
            borderWidth: 1,
            borderColor: border,
            borderRadius: 12,
            paddingVertical: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="copy" size={14} color="#0E0F0C" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: foreground,
            }}
          >
            Duplicate
          </Text>
        </Pressable>
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="trash-2" size={14} color="#EF4444" />
        </Pressable>
      </View>
    </View>
  );
};

export default TemplateCard;
