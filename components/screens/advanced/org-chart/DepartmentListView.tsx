import React from "react";
import { View, Text } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import OrgNode from "./OrgNode";
import { orgData } from "./data";

const DepartmentListView = () => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ gap: 12 }}>
      {orgData.departments.map((dept) => (
        <Card
          key={dept.id}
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
                {dept.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  marginTop: 2,
                }}
              >
                {dept.head.name} · {dept.head.title}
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
                {dept.head.teamSize} members
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {dept.members.map((member) => (
              <View
                key={member.initials}
                style={{
                  width: "48%",
                  maxWidth: 160,
                }}
              >
                <OrgNode person={member} isCompact />
              </View>
            ))}
          </View>
        </Card>
      ))}
    </View>
  );
};

export default DepartmentListView;
