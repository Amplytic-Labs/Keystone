import React from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import { LoadMoreFooter } from "@/components/common/LoadMoreFooter";
import type { PositionRow } from "./data";

const StyledFeather = withUniwind(Feather);

type OpenPositionsProps = {
  positions: PositionRow[];
  onAddPosition?: () => void;
  canManage?: boolean;
  isLoading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
};

const OpenPositions = ({ positions, onAddPosition, canManage = false, isLoading = false, hasMore = false, onLoadMore }: OpenPositionsProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const surface = useThemeColor("surface");

  const openPositions = positions.filter((p) => p.status !== "closed");

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            color: foreground,
          }}
        >
          Open Positions ({openPositions.length})
        </Text>
        {canManage && (
          <Pressable
            onPress={onAddPosition}
            hitSlop={8}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingVertical: 6,
              paddingHorizontal: 10,
              backgroundColor: surface,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#EBE8E0",
            })}
          >
            <StyledFeather name="plus" size={14} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: foreground,
              }}
            >
              New
            </Text>
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <View style={{ alignItems: "center", paddingVertical: 20 }}>
          <ActivityIndicator color="#FF5A1F" size="small" />
        </View>
      ) : openPositions.length === 0 ? (
        <View
          style={{
            backgroundColor: surfaceSecondary,
            borderRadius: 16,
            paddingVertical: 24,
            paddingHorizontal: 16,
            alignItems: "center",
          }}
        >
          <StyledFeather name="briefcase" size={28} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: mutedForeground,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            No open positions yet.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {openPositions.map((pos) => (
            <Pressable
              key={pos.$id}
              style={({ pressed }) => ({
                opacity: pressed ? 0.95 : 1,
                backgroundColor: surfaceSecondary,
                borderRadius: 16,
                paddingVertical: 14,
                paddingHorizontal: 16,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              })}
            >
              <View style={{ gap: 4, flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 14,
                    color: foreground,
                  }}
                >
                  {pos.title}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: mutedForeground,
                  }}
                >
                  {pos.candidate_count || 0}{" "}
                  {(pos.candidate_count || 0) === 1 ? "candidate" : "candidates"}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <View
                  style={{
                    backgroundColor:
                      pos.status === "open" ? "rgba(34, 197, 94, 0.12)" : "rgba(245, 158, 11, 0.12)",
                    borderRadius: 6,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 9,
                      color: pos.status === "open" ? "#22C55E" : "#F59E0B",
                      textTransform: "uppercase",
                    }}
                  >
                    {pos.status || "open"}
                  </Text>
                </View>
                <StyledFeather name="briefcase" size={16} color="#8A8A82" />
              </View>
            </Pressable>
          ))}
        </View>
      )}
      {hasMore && onLoadMore && <LoadMoreFooter hasMore={hasMore} onLoadMore={onLoadMore} label="Load More Positions" />}
    </View>
  );
};

export default OpenPositions;
