import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert, TextInput } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import { stageLabel, type CandidateRow, type StageHistoryRow } from "./data";

const StyledFeather = withUniwind(Feather);

type AdvanceCandidateSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  candidate: CandidateRow | null;
  history: StageHistoryRow[];
  onAdvance: (toStage: string, notes: string) => Promise<void>;
  onReject: (notes: string) => Promise<void>;
  onHire: () => Promise<void>;
};

const AdvanceCandidateSheet = ({
  isOpen,
  onOpenChange,
  candidate,
  history,
  onAdvance,
  onReject,
  onHire,
}: AdvanceCandidateSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!candidate) return null;

  const currentStage = candidate.current_stage;
  const order: string[] = ["applied", "screening", "interviewed", "offered", "hired"];
  const idx = order.indexOf(currentStage);
  const nextStageValue = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
  const isOffered = currentStage === "offered";
  const isHired = currentStage === "hired";
  const isRejected = currentStage === "rejected";

  const resetAndClose = (open: boolean) => {
    if (!open) setNotes("");
    onOpenChange(open);
  };

  const handleAdvance = async () => {
    if (!nextStageValue) return;
    setSubmitting(true);
    try {
      await onAdvance(nextStageValue, notes.trim());
      resetAndClose(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to advance candidate.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    setSubmitting(true);
    try {
      await onReject(notes.trim());
      resetAndClose(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to reject candidate.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleHire = async () => {
    setSubmitting(true);
    try {
      await onHire();
      resetAndClose(false);
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to hire candidate.");
    } finally {
      setSubmitting(false);
    }
  };

  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={resetAndClose}>
      <View style={{ paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                color: foreground,
              }}
            >
              {candidate.full_name}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                marginTop: 2,
              }}
            >
              Current stage: {stageLabel(currentStage)}
            </Text>
          </View>
          <Pressable onPress={() => resetAndClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 360 }}>
          <View style={{ gap: 14 }}>
            <View>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: mutedForeground,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                  marginBottom: 8,
                }}
              >
                Stage History
              </Text>
              {sortedHistory.length === 0 ? (
                <View
                  style={{
                    backgroundColor: background,
                    borderRadius: 12,
                    padding: 14,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    No stage changes yet.
                  </Text>
                </View>
              ) : (
                <View style={{ gap: 8 }}>
                  {sortedHistory.slice(0, 8).map((h) => (
                    <View
                      key={h.$id}
                      style={{
                        backgroundColor: background,
                        borderRadius: 12,
                        padding: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <StyledFeather name="chevron-right" size={14} color="#8A8A82" />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontFamily: "Inter-SemiBold",
                            fontSize: 12,
                            color: foreground,
                          }}
                        >
                          {stageLabel(h.from_stage)} → {stageLabel(h.to_stage)}
                        </Text>
                        {h.notes ? (
                          <Text
                            style={{
                              fontFamily: "Inter-Regular",
                              fontSize: 11,
                              color: mutedForeground,
                              marginTop: 2,
                            }}
                            numberOfLines={2}
                          >
                            {h.notes}
                          </Text>
                        ) : null}
                        <Text
                          style={{
                            fontFamily: "Inter-Regular",
                            fontSize: 10,
                            color: mutedForeground,
                            marginTop: 2,
                          }}
                        >
                          {new Date(h.created_at).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {!isHired && !isRejected && (
              <View>
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: mutedForeground,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                    marginBottom: 6,
                  }}
                >
                  Notes (Optional)
                </Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Interview feedback, decision context..."
                  placeholderTextColor="#8A8A82"
                  multiline
                  maxLength={500}
                  style={{
                    minHeight: 80,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: surfaceSecondary,
                    borderRadius: 12,
                    fontFamily: "Inter-Regular",
                    fontSize: 13,
                    color: foreground,
                    backgroundColor: surface,
                    textAlignVertical: "top",
                  }}
                />
              </View>
            )}
          </View>
        </ScrollView>

        {!isHired && !isRejected && (
          <View style={{ flexDirection: "row", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            {nextStageValue && (
              <Pressable
                onPress={handleAdvance}
                disabled={submitting}
                style={({ pressed }) => ({
                  flex: 1,
                  opacity: pressed ? 0.9 : submitting ? 0.5 : 1,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  backgroundColor: "#22C55E",
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 6,
                })}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <StyledFeather name="chevron-right" size={16} color="#FFFFFF" />
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 13,
                        color: "#FFFFFF",
                      }}
                    >
                      Advance to {stageLabel(nextStageValue)}
                    </Text>
                  </>
                )}
              </Pressable>
            )}

            <Pressable
              onPress={handleReject}
              disabled={submitting}
              style={({ pressed }) => ({
                flex: 1,
                opacity: pressed ? 0.9 : submitting ? 0.5 : 1,
                paddingVertical: 12,
                paddingHorizontal: 16,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "rgba(239, 68, 68, 0.3)",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                gap: 6,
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
          </View>
        )}

        {isOffered && (
          <Pressable
            onPress={handleHire}
            disabled={submitting}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : submitting ? 0.5 : 1,
              marginTop: 12,
              paddingVertical: 14,
              paddingHorizontal: 16,
              backgroundColor: "#FF5A1F",
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
            })}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <StyledFeather name="user-check" size={18} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 14,
                    color: "#FFFFFF",
                  }}
                >
                  Hire & Send Invite
                </Text>
              </>
            )}
          </Pressable>
        )}
      </View>
    </DetachedBottomSheet>
  );
};

export default AdvanceCandidateSheet;
