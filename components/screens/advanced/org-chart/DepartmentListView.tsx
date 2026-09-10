import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import OrgNode from "./OrgNode";
import type { OrgUserRow, DepartmentRow } from "./data";

type DepartmentListViewProps = {
  users: OrgUserRow[];
  groups: { department: DepartmentRow; head: OrgUserRow | null; members: OrgUserRow[] }[];
  onSelectUser?: (user: OrgUserRow) => void;
};

const DepartmentListView = ({ users, groups, onSelectUser }: DepartmentListViewProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");

  if (groups.length === 0) {
    return (
      <View style={{ alignItems: "center", paddingVertical: 24 }}>
        <Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: mutedForeground }}>
          No departments defined yet.
        </Text>
      </View>
    );
  }

  const teamSizeFor = (id: string) =>
    users.filter((u) => u.reports_to === id).length;

  return (
    <View style={{ gap: 12 }}>
      {groups.map((grp) => (
        <Card
          key={grp.department.$id}
          className="bg-surface"
          style={{ borderRadius: 20, padding: 16 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <View>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 16,
                  color: foreground,
                }}
              >
                {grp.department.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  marginTop: 2,
                }}
              >
                {grp.head ? `${grp.head.full_name || "Unknown"} · ${grp.head.job_title || "—"}` : "No department head"}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: background,
                borderRadius: 9999,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                {(grp.head ? 1 : 0) + grp.members.length} members
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {grp.head ? (
              <View style={{ width: "48%", maxWidth: 160 }}>
                <OrgNode
                  user={grp.head}
                  isCompact
                  teamSize={teamSizeFor(grp.head.$id)}
                  onPress={onSelectUser}
                />
              </View>
            ) : null}
            {grp.members.slice(0, 6).map((member) => (
              <View
                key={member.$id}
                style={{
                  width: "48%",
                  maxWidth: 160,
                }}
              >
                <OrgNode user={member} isCompact onPress={onSelectUser} />
              </View>
            ))}
            {grp.members.length > 6 ? (
              <View
                style={{
                  width: "48%",
                  maxWidth: 160,
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 11,
                    color: mutedForeground,
                  }}
                >
                  +{grp.members.length - 6} more
                </Text>
              </View>
            ) : null}
          </View>
        </Card>
      ))}
    </View>
  );
};

export default DepartmentListView;
