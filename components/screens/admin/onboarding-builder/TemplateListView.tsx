import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import ListHeader from "./ListHeader";
import StatsSummary from "./StatsSummary";
import TemplateCard from "./TemplateCard";
import { type Template } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TemplateListViewProps = {
  templates: Template[];
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onBack: () => void;
  onNewTemplate: () => void;
  onEdit: (template: Template) => void;
  onDuplicate: (template: Template) => void;
  onDelete: (template: Template) => void;
  onMore: (template: Template) => void;
};

const TemplateListView = ({
  templates,
  searchQuery,
  onSearchChange,
  onBack,
  onNewTemplate,
  onEdit,
  onDuplicate,
  onDelete,
  onMore,
}: TemplateListViewProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
      <ListHeader
        onBack={onBack}
        onNewTemplate={onNewTemplate}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />
      <StatsSummary templates={templates} />

      <View style={{ paddingHorizontal: 24, marginTop: 24, gap: 14 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 16,
              color: foreground,
            }}
          >
            Your Templates
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {templates.length} templates
          </Text>
        </View>

        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onEdit={onEdit}
            onDuplicate={() => onDuplicate(template)}
            onDelete={() => onDelete(template)}
            onMore={() => onMore(template)}
          />
        ))}
      </View>
    </ScrollView>
  );
};

export default TemplateListView;
