import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import OrgNode from "./OrgNode";
import MemberNode from "./MemberNode";
import type { OrgUserRow, DepartmentRow } from "./data";

type OrgTreeCardProps = {
  users: OrgUserRow[];
  departments: DepartmentRow[];
  ceoId: string | null;
  groups: { department: DepartmentRow; head: OrgUserRow | null; members: OrgUserRow[] }[];
  onSelectUser?: (user: OrgUserRow) => void;
};

const OrgTreeCard = ({ users, ceoId, groups, onSelectUser }: OrgTreeCardProps) => {
  const surfaceTertiary = useThemeColor("surface-tertiary");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const ceo = users.find((u) => u.$id === ceoId) || null;

  if (!ceo && users.length === 0) {
    return null;
  }

  const teamSizeFor = (id: string) =>
    users.filter((u) => u.reports_to === id).length;

  return (
    <Card
      className="bg-surface"
      style={{ borderRadius: 28, paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 }}
    >
      {ceo ? (
        <>
          <View style={{ alignItems: "center", marginBottom: 20 }}>
            <OrgNode user={ceo} isCEO teamSize={teamSizeFor(ceo.$id)} onPress={onSelectUser} />
          </View>

          <View
            style={{
              width: 2,
              height: 16,
              backgroundColor: surfaceTertiary,
              alignSelf: "center",
            }}
          />

          <View
            style={{
              height: 2,
              backgroundColor: surfaceTertiary,
              marginHorizontal: 18,
              marginBottom: 8,
            }}
          />
        </>
      ) : null}

      {groups.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 12 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground }}>
            No departments defined yet.
          </Text>
        </View>
      ) : (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          {groups.map((grp) => (
            <View
              key={grp.department.$id}
              style={{
                width: "48%",
                alignItems: "center",
                gap: 10,
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: mutedForeground,
                  textAlign: "center",
                }}
                numberOfLines={1}
              >
                {grp.department.name}
              </Text>
              <View
                style={{
                  width: 2,
                  height: 8,
                  backgroundColor: surfaceTertiary,
                }}
              />
              {grp.head ? (
                <OrgNode
                  user={grp.head}
                  teamSize={teamSizeFor(grp.head.$id)}
                  onPress={onSelectUser}
                />
              ) : (
                <View
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    backgroundColor: "#FAFAF8",
                    borderRadius: 16,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 10,
                      color: mutedForeground,
                      textAlign: "center",
                    }}
                  >
                    No head
                  </Text>
                </View>
              )}
              <View
                style={{
                  width: 2,
                  height: 8,
                  backgroundColor: surfaceTertiary,
                }}
              />
              <View style={{ gap: 4, alignItems: "center" }}>
                {grp.members.slice(0, 6).map((member) => (
                  <MemberNode key={member.$id} member={member} onPress={onSelectUser} />
                ))}
                {grp.members.length > 6 ? (
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 10,
                      color: mutedForeground,
                      marginTop: 2,
                    }}
                  >
                    +{grp.members.length - 6} more
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
};

export default OrgTreeCard;
