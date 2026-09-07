import React, { useState } from "react";
import { View, Text, Pressable, TextInput, ScrollView, FlatList, ActivityIndicator } from "react-native";
import { useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import type { OrgUserRow, DepartmentRow, LocationRow } from "./data";
import { SHIFT_LEGEND, shiftLabel, colorForUser, initialsFromName } from "./data";

const StyledFeather = withUniwind(Feather);

type AddShiftSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate: string;
  users: OrgUserRow[];
  departments: DepartmentRow[];
  locations: LocationRow[];
  onSubmit: (payload: {
    userId: string;
    date: string;
    startTime: string;
    endTime: string;
    shiftType: string;
    departmentId: string | null;
    locationId: string | null;
    notes: string;
  }) => Promise<void>;
};

const FieldLabel = ({ children }: { children: React.ReactNode }) => {
  const foreground = useThemeColor("foreground");
  return (
    <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground, marginBottom: 6 }}>
      {children}
    </Text>
  );
};

const AddShiftSheet = ({
  isOpen,
  onOpenChange,
  defaultDate,
  users,
  departments,
  locations,
  onSubmit,
}: AddShiftSheetProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const muted = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");

  const [userId, setUserId] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState("06:00");
  const [endTime, setEndTime] = useState("14:00");
  const [shiftType, setShiftType] = useState("morning");
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [locationId, setLocationId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setDate(defaultDate);
      setUserId("");
      setStartTime("06:00");
      setEndTime("14:00");
      setShiftType("morning");
      setDepartmentId(null);
      setLocationId(null);
      setNotes("");
      setError(null);
    }
  }, [isOpen, defaultDate]);

  const inputStyle = {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: surfaceSecondary,
    borderRadius: 12,
    fontFamily: "Inter-Regular" as const,
    fontSize: 14,
    color: foreground,
    backgroundColor: surface,
  };

  const handleClose = (open: boolean) => {
    if (!open) setError(null);
    onOpenChange(open);
  };

  const handleSubmit = async () => {
    if (!userId) {
      setError("Please assign an employee.");
      return;
    }
    if (!date.trim()) {
      setError("Date is required (YYYY-MM-DD).");
      return;
    }
    if (!startTime.trim() || !endTime.trim()) {
      setError("Start and end times are required (HH:MM).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        userId,
        date: date.trim(),
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        shiftType,
        departmentId,
        locationId,
        notes: notes.trim(),
      });
      handleClose(false);
    } catch (err: any) {
      setError(err.message || "Failed to create shift.");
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
            Add Shift
          </Text>
          <Pressable onPress={() => handleClose(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={muted} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 460 }}>
          <View style={{ gap: 16 }}>
            <View>
              <FieldLabel>Assign Employee *</FieldLabel>
              <View style={{ maxHeight: 160, borderWidth: 1, borderColor: surfaceSecondary, borderRadius: 12, padding: 8, backgroundColor: background }}>
                <FlatList
                  data={users}
                  keyExtractor={(item) => item.$id}
                  renderItem={({ item }) => {
                    const isSelected = userId === item.$id;
                    return (
                      <Pressable
                        onPress={() => setUserId(item.$id)}
                        style={({ pressed }) => ({
                          opacity: pressed ? 0.85 : 1,
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                          paddingVertical: 8,
                          paddingHorizontal: 8,
                          backgroundColor: isSelected ? "#FF5A1F" : "transparent",
                          borderRadius: 10,
                          marginBottom: 4,
                        })}
                      >
                        <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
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
                          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: isSelected ? "#FFFFFF" : foreground }}>
                            {item.full_name || "Unknown"}
                          </Text>
                          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: isSelected ? "rgba(255,255,255,0.8)" : muted }}>
                            {item.job_title || "—"}
                          </Text>
                        </View>
                        {isSelected ? (
                          <StyledFeather name="check" size={16} color="#FFFFFF" />
                        ) : null}
                      </Pressable>
                    );
                  }}
                  ListEmptyComponent={
                    <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: muted, padding: 12 }}>
                      No employees found.
                    </Text>
                  }
                  showsVerticalScrollIndicator={false}
                />
              </View>
            </View>

            <View>
              <FieldLabel>Date (YYYY-MM-DD) *</FieldLabel>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="2025-03-19"
                placeholderTextColor="#8A8A82"
                style={inputStyle}
              />
            </View>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <FieldLabel>Start Time *</FieldLabel>
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="06:00"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>
              <View style={{ flex: 1 }}>
                <FieldLabel>End Time *</FieldLabel>
                <TextInput
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="14:00"
                  placeholderTextColor="#8A8A82"
                  style={inputStyle}
                />
              </View>
            </View>

            <View>
              <FieldLabel>Shift Type</FieldLabel>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {SHIFT_LEGEND.filter((s) => s.type !== "off").map((opt) => {
                  const isSelected = shiftType === opt.type;
                  return (
                    <Pressable
                      key={opt.type}
                      onPress={() => setShiftType(opt.type)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        flex: 1,
                        paddingVertical: 10,
                        alignItems: "center",
                        borderRadius: 12,
                        backgroundColor: isSelected ? opt.color : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? opt.color : surfaceSecondary,
                      })}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-SemiBold",
                          fontSize: 12,
                          color: isSelected ? opt.textColor : foreground,
                        }}
                      >
                        {shiftLabel(opt.type)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <FieldLabel>Department</FieldLabel>
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                <Pressable
                  onPress={() => setDepartmentId(null)}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.9 : 1,
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    backgroundColor: !departmentId ? "#0E0F0C" : surface,
                    borderWidth: 1.5,
                    borderColor: !departmentId ? "#0E0F0C" : surfaceSecondary,
                  })}
                >
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: !departmentId ? "#FFFFFF" : foreground }}>
                    None
                  </Text>
                </Pressable>
                {departments.map((dept) => {
                  const isSelected = departmentId === dept.$id;
                  return (
                    <Pressable
                      key={dept.$id}
                      onPress={() => setDepartmentId(dept.$id)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        paddingVertical: 8,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        backgroundColor: isSelected ? "#0E0F0C" : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
                      })}
                    >
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: isSelected ? "#FFFFFF" : foreground }}>
                        {dept.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <FieldLabel>Location</FieldLabel>
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                <Pressable
                  onPress={() => setLocationId(null)}
                  style={({ pressed }) => ({
                    opacity: pressed ? 0.9 : 1,
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    backgroundColor: !locationId ? "#0E0F0C" : surface,
                    borderWidth: 1.5,
                    borderColor: !locationId ? "#0E0F0C" : surfaceSecondary,
                  })}
                >
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: !locationId ? "#FFFFFF" : foreground }}>
                    None
                  </Text>
                </Pressable>
                {locations.map((loc) => {
                  const isSelected = locationId === loc.$id;
                  return (
                    <Pressable
                      key={loc.$id}
                      onPress={() => setLocationId(loc.$id)}
                      style={({ pressed }) => ({
                        opacity: pressed ? 0.9 : 1,
                        paddingVertical: 8,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        backgroundColor: isSelected ? "#0E0F0C" : surface,
                        borderWidth: 1.5,
                        borderColor: isSelected ? "#0E0F0C" : surfaceSecondary,
                      })}
                    >
                      <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: isSelected ? "#FFFFFF" : foreground }}>
                        {loc.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View>
              <FieldLabel>Notes (Optional)</FieldLabel>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Add shift notes…"
                placeholderTextColor="#8A8A82"
                multiline
                maxLength={500}
                style={{ ...inputStyle, minHeight: 80, textAlignVertical: "top" }}
              />
            </View>

            {error ? (
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: "#DC2626" }}>
                {error}
              </Text>
            ) : null}
          </View>
        </ScrollView>

        <View style={{ flexDirection: "row", gap: 12, marginTop: 18 }}>
          <Pressable
            onPress={() => handleClose(false)}
            style={({ pressed }) => ({
              flex: 1,
              opacity: pressed ? 0.9 : 1,
              paddingVertical: 14,
              backgroundColor: background,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
              Cancel
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={({ pressed }) => ({
              flex: 2,
              opacity: pressed ? 0.9 : submitting ? 0.5 : 1,
              paddingVertical: 14,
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
                <StyledFeather name="plus" size={16} color="#FFFFFF" />
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
                  Create Shift
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </DetachedBottomSheet>
  );
};

export default AddShiftSheet;
