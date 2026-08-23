import React from "react";
import { View, Text, Pressable, ScrollView, useWindowDimensions } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Chip, useThemeColor } from "heroui-native";
import { ProgressBar } from "@/components/common/charts";
import { CATEGORY_CONFIG, CATEGORY_FILTERS, MY_SKILLS, SKILL_GAPS, PRIORITY_CONFIG } from "./data";
import type { Skill, SkillGap } from "./types";

const StyledFeather = withUniwind(Feather);

type CategoryFilterProps = {
  selected: string;
  onSelect: (id: string) => void;
};

const CategoryFilter = ({ selected, onSelect }: CategoryFilterProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
      >
        {CATEGORY_FILTERS.map((cat) => {
          const isActive = selected === cat.id;
          return (
            <Chip
              key={cat.id}
              variant={isActive ? "primary" : "secondary"}
              color={isActive ? "default" : "default"}
              animation="disable-all"
              onPress={() => onSelect(cat.id)}
              className={isActive ? "bg-foreground" : "bg-surface"}
            >
              <Chip.Label
                className={isActive ? "text-background" : "text-muted-foreground"}
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {cat.label}
              </Chip.Label>
            </Chip>
          );
        })}
      </ScrollView>
    </View>
  );
};

type SkillTagProps = {
  skill: Skill;
};

const SkillTag = ({ skill }: SkillTagProps) => {
  const foreground = useThemeColor("foreground");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max((screenWidth - 114) / 2, 80);
  const config = CATEGORY_CONFIG[skill.category];
  return (
    <View
      className="bg-surface rounded-[14px]"
      style={{
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 6,
        minWidth: 120,
        flex: 1,
        flexBasis: "48%",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            backgroundColor: config.bgColor,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name={config.iconName} size={11} color={config.color} />
        </View>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 13,
            fontWeight: 600,
            color: foreground,
            flexShrink: 1,
          }}
          numberOfLines={1}
        >
          {skill.name}
        </Text>
      </View>

      <ProgressBar
        progress={skill.level}
        width={barWidth}
        height={6}
        color={config.color}
        trackColor="#F4F2EC"
        radius={9999}
      />

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            fontWeight: 600,
            color: config.color,
          }}
        >
          {skill.level}%
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
          <StyledFeather name="star" size={10} color="#F59E0B" />
          <Text className="text-[10px] text-muted-foreground">
            {skill.endorsedBy}
          </Text>
        </View>
      </View>
    </View>
  );
};

type SkillGapBarProps = {
  gap: SkillGap;
};

const SkillGapBar = ({ gap }: SkillGapBarProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const config = PRIORITY_CONFIG[gap.priority];
  return (
    <View
      className="bg-surface rounded-[14px] p-[14px]"
      style={{ gap: 8 }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 13,
            fontWeight: 600,
            color: foreground,
            flexShrink: 1,
          }}
        >
          {gap.skill}
        </Text>
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 9999,
            backgroundColor: `${config.color}15`,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 10,
              fontWeight: 600,
              color: config.color,
            }}
          >
            {config.label}
          </Text>
        </View>
      </View>

      <View
        style={{
          position: "relative",
          height: 24,
          backgroundColor: background,
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${gap.currentLevel}%`,
            backgroundColor: "#8A8A82",
            borderTopLeftRadius: 8,
            borderBottomLeftRadius: 8,
            opacity: 0.5,
          }}
        />
        <View
          style={{
            position: "absolute",
            left: `${gap.requiredLevel}%`,
            top: 2,
            bottom: 2,
            width: 2,
            backgroundColor: config.color,
            borderRadius: 1,
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 10,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            {gap.currentLevel}%
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 10,
              fontWeight: 700,
              color: config.color,
            }}
          >
            Target: {gap.requiredLevel}%
          </Text>
        </View>
      </View>
    </View>
  );
};

type SkillsTabContentProps = {
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
};

const SkillsTabContent = ({ selectedCategory, onSelectCategory }: SkillsTabContentProps) => {
  const foreground = useThemeColor("foreground");
  const filteredSkills =
    selectedCategory === "all"
      ? MY_SKILLS
      : MY_SKILLS.filter((s) => s.category === selectedCategory);

  return (
    <>
      <CategoryFilter selected={selectedCategory} onSelect={onSelectCategory} />

      <View
        style={{
          paddingHorizontal: 24,
          marginTop: 14,
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {filteredSkills.map((skill) => (
          <SkillTag key={skill.id} skill={skill} />
        ))}
      </View>

      <View style={{ paddingHorizontal: 24, marginTop: 20 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <StyledFeather name="target" size={18} color="#FF5A1F" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                fontWeight: 700,
                color: foreground,
              }}
            >
              Skill Gaps Analysis
            </Text>
          </View>
          <StyledFeather name="chevron-right" size={18} color="#8A8A82" />
        </View>

        <Text className="text-[12px] text-muted-foreground" style={{ marginBottom: 12 }}>
          Skills needed for your next role: Staff Engineer
        </Text>

        <View style={{ gap: 8 }}>
          {SKILL_GAPS.map((gap, index) => (
            <SkillGapBar key={index} gap={gap} />
          ))}
        </View>
      </View>
    </>
  );
};

export default SkillsTabContent;
