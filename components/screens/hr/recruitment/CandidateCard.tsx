import React from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  type CandidateRow,
  type PositionRow,
  initialsFromName,
  appliedAgoLabel,
  stageColor,
  stageLabel,
  sourceLabel,
  nextStage,
} from "./data";

const StyledFeather = withUniwind(Feather);

const GRADIENT_PALETTE: { start: string; end: string }[] = [
  { start: "#FF5A1F", end: "#FF8A5C" },
  { start: "#6366F1", end: "#8B5CF6" },
  { start: "#10B981", end: "#34D399" },
  { start: "#EC4899", end: "#F472B6" },
  { start: "#0EA5E9", end: "#38BDF8" },
];

function gradientFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return GRADIENT_PALETTE[h % GRADIENT_PALETTE.length];
}

const SOURCE_ICON: Record<string, "link" | "users" | "mail" | "briefcase" | "globe" | "file-text" | "help-circle"> = {
  linkedin: "link",
  referral: "users",
  website: "globe",
  agency: "briefcase",
  direct: "mail",
  job_board: "file-text",
  other: "help-circle",
};

type SourceChipProps = {
  source: string;
};

const SourceChip = ({ source }: SourceChipProps) => {
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const icon = SOURCE_ICON[source] || "help-circle";
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        paddingVertical: 2,
        paddingHorizontal: 8,
        backgroundColor: surfaceSecondary,
        borderRadius: 10,
      }}
    >
      <StyledFeather name={icon} size={10} color="#8A8A82" />
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 9,
          color: mutedForeground,
        }}
      >
        {sourceLabel(source)}
      </Text>
    </View>
  );
};

type CandidateCardProps = {
  candidate: CandidateRow;
  position?: PositionRow | null;
  expanded?: boolean;
  canManage?: boolean;
  onToggle?: () => void;
  onAdvance?: () => void;
  onReject?: () => void;
  onHire?: () => void;
  notesInput?: string;
  onNotesChange?: (notes: string) => void;
  onNotesBlur?: () => void;
};

const CandidateCard = ({
  candidate,
  position,
  expanded = false,
  canManage = false,
  onToggle,
  onAdvance,
  onReject,
  onHire,
  notesInput = "",
  onNotesChange,
  onNotesBlur,
}: CandidateCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const color = stageColor(candidate.current_stage);
  const stageStr = stageLabel(candidate.current_stage);
  const isOffered = candidate.current_stage === "offered";
  const isHired = candidate.current_stage === "hired";
  const isRejected = candidate.current_stage === "rejected";
  const canAdvance = !!nextStage(candidate.current_stage) && canManage;
  const grad = gradientFor(candidate.$id || candidate.email);
  const positionTitle = position?.title || candidate.applied_position || "Open Role";

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        padding: 18,
      }}
    >
      <Pressable
        onPress={canManage ? onToggle : undefined}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <LinearGradient
          colors={[grad.start, grad.end]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#FFFFFF",
            }}
          >
            {initialsFromName(candidate.full_name)}
          </Text>
        </LinearGradient>

        <View style={{ flex: 1, gap: 6, minWidth: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 15,
                color: foreground,
              }}
              numberOfLines={1}
            >
              {candidate.full_name}
            </Text>
            <SourceChip source={candidate.source} />
          </View>

          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: mutedForeground,
            }}
            numberOfLines={1}
          >
            {positionTitle}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color,
              }}
            >
              {stageStr}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {appliedAgoLabel(candidate.applied_at || candidate.created_at)}
            </Text>
          </View>
        </View>

        {canManage && (
          <StyledFeather
            name={expanded ? "chevron-down" : "chevron-right"}
            size={20}
            color="#8A8A82"
          />
        )}
      </Pressable>

      {expanded && canManage && (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: "#EBE8E0",
            paddingTop: 14,
            marginTop: 14,
          }}
        >
          <View style={{ marginBottom: 14 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <StyledFeather name="file-text" size={14} color="#8A8A82" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: foreground,
                }}
              >
                Candidate Notes
              </Text>
            </View>

            <View
              style={{
                backgroundColor: background,
                padding: 12,
                borderRadius: 12,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: foreground,
                  lineHeight: 18,
                }}
              >
                {candidate.notes || candidate.email}
              </Text>
            </View>

            <TextInput
              value={notesInput}
              onChangeText={onNotesChange}
              onBlur={onNotesBlur}
              placeholder="Add interview feedback, observations..."
              placeholderTextColor="#8A8A82"
              multiline
              maxLength={500}
              style={{
                minHeight: 60,
                marginTop: 10,
                padding: 12,
                borderWidth: 1,
                borderColor: "#EBE8E0",
                borderRadius: 12,
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: foreground,
                backgroundColor: surface,
                textAlignVertical: "top",
              }}
            />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
                marginTop: 4,
                textAlign: "right",
              }}
            >
              {notesInput.length}/500
            </Text>
          </View>

          {!isHired && !isRejected && (
            <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
              {canAdvance && (
                <Pressable
                  onPress={onAdvance}
                  style={({ pressed }) => ({
                    flex: 1,
                    opacity: pressed ? 0.9 : 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    backgroundColor: "rgba(34, 197, 94, 0.1)",
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: "rgba(34, 197, 94, 0.3)",
                  })}
                >
                  <StyledFeather name="chevron-right" size={16} color="#16A34A" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 13,
                      color: "#16A34A",
                    }}
                  >
                    Advance
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={onReject}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: pressed ? 0.9 : 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "rgba(239, 68, 68, 0.3)",
                })}
              >
                <StyledFeather name="x" size={16} color="#DC2626" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: "#DC2626",
                  }}
                >
                  Reject
                </Text>
              </Pressable>

              {isOffered && (
                <Pressable
                  onPress={onHire}
                  style={({ pressed }) => ({
                    flex: 1,
                    opacity: pressed ? 0.9 : 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingVertical: 12,
                    paddingHorizontal: 16,
                    backgroundColor: "#FF5A1F",
                    borderRadius: 12,
                  })}
                >
                  <StyledFeather name="check" size={16} color="#FFFFFF" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 13,
                      color: "#FFFFFF",
                    }}
                  >
                    Hire
                  </Text>
                </Pressable>
              )}
            </View>
          )}

          {isHired && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: "rgba(34, 197, 94, 0.08)",
                borderRadius: 12,
                padding: 12,
              }}
            >
              <StyledFeather name="check-circle" size={18} color="#22C55E" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: "#22C55E",
                  flex: 1,
                }}
              >
                Hired — invite sent to {candidate.email}
              </Text>
            </View>
          )}

          {isRejected && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                backgroundColor: "rgba(239, 68, 68, 0.08)",
                borderRadius: 12,
                padding: 12,
              }}
            >
              <StyledFeather name="x-circle" size={18} color="#EF4444" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: "#EF4444",
                  flex: 1,
                }}
              >
                Rejected
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default CandidateCard;
