import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, FlatList, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import OrgAvatar from "./OrgAvatar";
import type { OrgUserRow } from "./data";
import { initialsFromName, colorForUser } from "./data";

const StyledFeather = withUniwind(Feather);

type EditManagerSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: OrgUserRow | null;
  candidates: OrgUserRow[];
  onSubmit: (managerId: string | null) => Promise<void>;
};

const EditManagerSheet = ({ isOpen, onOpenChange, user, candidates, onSubmit }: EditManagerSheetProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const background = useThemeColor("background");
  const [query, setQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = candidates.filter((c) => {
    if (user && c.$id === user.$id) return false;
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

  const handleSelect = async (managerId: string) => {
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(managerId);
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to update reporting line.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(null);
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to update reporting line.");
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
            Edit Reporting Line
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground, marginBottom: 12 }}>
          {user ? `Set new manager for ${user.full_name || "this employee"}` : ""}
        </Text>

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
            style={{
              flex: 1,
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: foreground,
              paddingVertical: 4,
            }}
          />
        </View>

        <View style={{ maxHeight: 320 }}>
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.$id}
            renderItem={({ item }) => (
              <Pressable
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
                  borderColor: user?.reports_to === item.$id ? "#FF5A1F" : "transparent",
                })}
              >
                <OrgAvatar
                  userId={item.$id ?? undefined}
                  name={item.full_name ?? undefined}
                  initials={initialsFromName(item.full_name)}
                  bgColor={colorForUser(item.$id)}
                  size={32}
                />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
                    {item.full_name || "Unknown"}
                  </Text>
                  <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>
                    {item.job_title || "—"}
                  </Text>
                </View>
                {user?.reports_to === item.$id ? (
                  <StyledFeather name="check" size={16} color="#FF5A1F" />
                ) : null}
              </Pressable>
            )}
            ListEmptyComponent={
              <View style={{ alignItems: "center", paddingVertical: 24 }}>
                <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
                  No matching employees.
                </Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>

        <Pressable
          onPress={handleClear}
          disabled={submitting}
          style={({ pressed }) => ({
            marginTop: 12,
            opacity: pressed ? 0.85 : submitting ? 0.5 : 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            paddingVertical: 12,
            backgroundColor: surface,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: surfaceSecondary,
          })}
        >
          <StyledFeather name="user-x" size={16} color="#0E0F0C" />
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>
            {submitting ? "Saving…" : "Clear manager (set as top-level)"}
          </Text>
        </Pressable>

        {error ? (
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#DC2626", marginTop: 10 }}>
            {error}
          </Text>
        ) : null}
      </View>
    </DetachedBottomSheet>
  );
};

export default EditManagerSheet;
