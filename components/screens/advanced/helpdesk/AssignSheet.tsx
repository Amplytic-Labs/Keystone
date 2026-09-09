import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { TicketRow, OrgUserRow } from "./data";
import { colorForUser, initialsFromName, statusStyle, categoryLabel } from "./data";

const StyledFeather = withUniwind(Feather);

type AssignSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: TicketRow | null;
  candidates: OrgUserRow[];
  onSubmit: (assigneeId: string) => Promise<void>;
};

const AssignSheet = ({ isOpen, onOpenChange, ticket, candidates, onSubmit }: AssignSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const [query, setQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = candidates.filter((c) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.full_name || "").toLowerCase().includes(q) ||
      (c.job_title || "").toLowerCase().includes(q)
    );
  });

  const handleClose = (open: boolean) => {
    if (!open) {
      setQuery("");
      setError(null);
    }
    onOpenChange(open);
  };

  const handleSelect = async (assigneeId: string) => {
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(assigneeId);
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to assign ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={handleClose}>
      <View style={{ paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 18,
          }}
        >
          <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 20, color: foreground }}>
            Assign Ticket
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        {ticket ? (
          <View style={{ marginBottom: 16, padding: 12, backgroundColor: surface, borderRadius: 12 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
              {ticket.subject}
            </Text>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, marginTop: 2 }}>
              {categoryLabel(ticket.category)} · {statusStyle(ticket.status).label}
            </Text>
          </View>
        ) : null}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            backgroundColor: background,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: surfaceSecondary,
            marginBottom: 12,
          }}
        >
          <StyledFeather name="search" size={16} color="#8A8A82" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search by name or job title"
            placeholderTextColor="#8A8A82"
            style={{ flex: 1, fontFamily: "Inter-Regular", fontSize: 14, color: foreground, paddingVertical: 4 }}
          />
        </View>

        <View style={{ maxHeight: 320 }}>
          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 320 }}>
            {filtered.length === 0 ? (
              <View style={{ alignItems: "center", paddingVertical: 24 }}>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted }}>
                  No matching team members.
                </Text>
              </View>
            ) : (
              filtered.map((item) => (
                <Pressable
                  key={item.$id}
                  onPress={() => handleSelect(item.$id)}
                  disabled={submitting}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.85 : 1,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    backgroundColor: surface,
                    borderRadius: 12,
                    marginBottom: 8,
                    borderWidth: 1,
                    borderColor: ticket?.assigned_to === item.$id ? "#FF5A1F" : "transparent",
                  })}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: colorForUser(item.$id),
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 11, color: "#FFFFFF" }}>
                      {initialsFromName(item.full_name)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
                      {item.full_name || "Unknown"}
                    </Text>
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>
                      {item.job_title || "—"}
                    </Text>
                  </View>
                  {ticket?.assigned_to === item.$id ? (
                    <StyledFeather name="check" size={16} color="#FF5A1F" />
                  ) : null}
                </Pressable>
              ))
            )}
          </ScrollView>
        </View>

        {error ? (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#DC2626", marginTop: 10 }}>
            {error}
          </Text>
        ) : null}
      </View>
    </DetachedBottomSheet>
  );
};

export default AssignSheet;
