import React from "react";
import { View } from "react-native";
import { Card,
  useThemeColor,
} from "heroui-native";
import OrgNode from "./OrgNode";
import MemberNode from "./MemberNode";
import { orgData } from "./data";

const OrgTreeCard = () => {
  const surfaceTertiary = useThemeColor("surface-tertiary");

  return (
    <Card
      className="bg-surface"
      style={{ borderRadius: 28, paddingHorizontal: 16, paddingTop: 24, paddingBottom: 20 }}
    >
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <OrgNode person={orgData.ceo} isCEO />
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

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        {orgData.departments.map((dept) => (
          <View
            key={dept.id}
            style={{
              width: "48%",
              alignItems: "center",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <View
              style={{
                width: 2,
                height: 8,
                backgroundColor: surfaceTertiary,
              }}
            />
            <OrgNode person={dept.head} />
            <View
              style={{
                width: 2,
                height: 8,
                backgroundColor: surfaceTertiary,
              }}
            />
            <View style={{ gap: 4, alignItems: "center" }}>
              {dept.members.map((member) => (
                <MemberNode key={member.initials} member={member} />
              ))}
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
};

export default OrgTreeCard;
