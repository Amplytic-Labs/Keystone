import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Chip, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Candidate, SourceType } from "./data";

const StyledFeather = withUniwind(Feather);

const SOURCE_ICON: Record<SourceType, "link" | "users" | "mail" | "briefcase"> = {
  linkedin: "link",
  referral: "users",
  website: "mail",
  agency: "briefcase",
};

type SourceChipProps = {
  source: SourceType;
  label: string;
};

const SourceChip = ({ source, label }: SourceChipProps) => {
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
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
      <StyledFeather name={SOURCE_ICON[source]} size={10} color="#8A8A82" />
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 9,
          color: mutedForeground,
        }}
      >
        {label}
      </Text>
    </View>
  );
};

type CandidateCardProps = {
  candidate: Candidate;
  expanded?: boolean;
  onToggle?: () => void;
  onAdvance?: () => void;
  onReject?: () => void;
  onOffer?: () => void;
  onNotesChange?: (notes: string) => void;
  notesInput?: string;
};

const CandidateCard = ({
  candidate,
  expanded = false,
  onToggle,
  onAdvance,
  onReject,
  onOffer,
  onNotesChange,
  notesInput = "",
}: CandidateCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const isExpandable = candidate.expandable;

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        padding: 18,
      }}
    >
      <Pressable
        onPress={isExpandable ? onToggle : undefined}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
        }}
      >
        <LinearGradient
          colors={[candidate.gradientStart, candidate.gradientEnd]}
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
            {candidate.initials}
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
            >
              {candidate.name}
            </Text>
            <SourceChip source={candidate.source} label={candidate.sourceLabel} />
          </View>

          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: mutedForeground,
            }}
          >
            {candidate.role}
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
                color: candidate.statusColor,
              }}
            >
              {candidate.statusLabel}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {candidate.appliedAgo}
            </Text>
          </View>
        </View>

        <StyledFeather
          name={expanded ? "chevron-down" : "chevron-right"}
          size={20}
          color="#8A8A82"
        />
      </Pressable>

      {expanded && candidate.interviewNotes && (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: "#EBE8E0",
            paddingTop: 14,
            marginTop: 14,
          }}
        >
          <View
            style={{
              marginBottom: 14,
            }}
          >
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
                Interview Notes
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 10,
                  color: mutedForeground,
                  marginLeft: "auto",
                }}
              >
                {candidate.notesUpdatedLabel}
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
                  color: "#5A5A52",
                  lineHeight: 18,
                }}
              >
                {candidate.interviewNotes}
              </Text>
            </View>

            <TextInput
              value={notesInput}
              onChangeText={onNotesChange}
              placeholder="Interview feedback, notes, observations..."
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

          <View style={{ flexDirection: "row", gap: 10 }}>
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

            <Pressable
              onPress={onReject}
              style={({ pressed }) => ({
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

            {candidate.hasOfferAction && (
              <Pressable
                onPress={onOffer}
                style={({ pressed }) => ({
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
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: "#FFFFFF",
                  }}
                >
                  Offer
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

import { TextInput } from "react-native";

export default CandidateCard;
