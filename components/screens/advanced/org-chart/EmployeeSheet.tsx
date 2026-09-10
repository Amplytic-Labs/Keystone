import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import { DetachedBottomSheet } from "@/components/ui/DetachedBottomSheet";
import OrgAvatar from "./OrgAvatar";
import type { OrgUserRow } from "./data";
import { initialsFromName, colorForUser } from "./data";

const StyledFeather = withUniwind(Feather);

type EmployeeSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: OrgUserRow | null;
  canManage?: boolean;
  onEditManager?: () => void;
};

const Row = ({ icon, label, value }: { icon: string; label: string; value: string }) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const background = useThemeColor("background");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 12,
        paddingHorizontal: 14,
        backgroundColor: background,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: surfaceSecondary,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: surfaceSecondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={icon as any} size={16} color="#8A8A82" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: "Inter-Medium", fontSize: 11, color: mutedForeground }}>
          {label}
        </Text>
        <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground, marginTop: 2 }}>
          {value || "—"}
        </Text>
      </View>
    </View>
  );
};

const EmployeeSheet = ({ isOpen, onOpenChange, user, canManage, onEditManager }: EmployeeSheetProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  if (!user) return null;
  const initials = initialsFromName(user.full_name);
  const avatarColor = colorForUser(user.$id);

  return (
    <DetachedBottomSheet isOpen={isOpen} onOpenChange={onOpenChange}>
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
            Employee Profile
          </Text>
          <Pressable onPress={() => onOpenChange(false)} hitSlop={8}>
            <StyledFeather name="x" size={22} color={mutedForeground} />
          </Pressable>
        </View>

        <View style={{ alignItems: "center", marginBottom: 16 }}>
          <OrgAvatar
            userId={user?.$id ?? undefined}
            name={user?.full_name ?? undefined}
            initials={initials}
            bgColor={avatarColor}
            size={64}
          />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 18,
              color: foreground,
              marginTop: 8,
            }}
          >
            {user.full_name || "Unknown"}
          </Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground, marginTop: 2 }}>
            {user.job_title || "—"}
          </Text>
        </View>

        <View style={{ gap: 8 }}>
          <Row icon="mail" label="Email" value={user.email || ""} />
          <Row icon="briefcase" label="Job Title" value={user.job_title || ""} />
          <Row icon="calendar" label="Joined" value={user.join_date ? user.join_date.slice(0, 10) : "—"} />
          <Row icon="activity" label="Status" value={user.employment_status || "active"} />
        </View>

        {canManage ? (
          <Pressable
            onPress={onEditManager}
            style={({ pressed }) => ({
              marginTop: 18,
              opacity: pressed ? 0.9 : 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              paddingVertical: 14,
              backgroundColor: "#0E0F0C",
              borderRadius: 14,
            })}
          >
            <StyledFeather name="edit-2" size={16} color="#FFFFFF" />
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FFFFFF" }}>
              Edit Reporting Line
            </Text>
          </Pressable>
        ) : null}
      </View>
    </DetachedBottomSheet>
  );
};

export default EmployeeSheet;
