import React from "react";
import { View, Text } from "react-native";
import { Tabs } from "heroui-native";

type DepartmentFilterPillsProps = {
  departments: string[];
  active: string;
  onSelect: (department: string) => void;
};

const DepartmentFilterPills = ({
  departments,
  active,
  onSelect,
}: DepartmentFilterPillsProps) => {
  return (
    <View className="pt-2 pb-5 px-6">
      <Tabs
        animation="disable-all"
        variant="secondary"
        value={active}
        onValueChange={(value) => onSelect(value as string)}
      >
        <Tabs.List className="border-b-0">
          <Tabs.ScrollView
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2.5 py-1"
          >
            <Tabs.Indicator />
            {departments.map((dept) => (
              <Tabs.Trigger
                key={dept}
                value={dept}
                className="rounded-2xl"
              >
                {({ isSelected }) => (
                  <View
                    className={`h-8 px-5 rounded-2xl items-center justify-center ${
                      isSelected ? "bg-foreground" : "bg-surface"
                    }`}
                  >
                    <Text
                      className={`text-[12px] font-semibold ${
                        isSelected ? "text-background" : "text-foreground"
                      }`}
                    >
                      {dept}
                    </Text>
                  </View>
                )}
              </Tabs.Trigger>
            ))}
          </Tabs.ScrollView>
        </Tabs.List>
      </Tabs>
    </View>
  );
};

export default DepartmentFilterPills;
