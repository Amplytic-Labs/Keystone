import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type SkillCategory = "technical" | "soft-skills" | "leadership";

export type Skill = {
  id: string;
  name: string;
  category: SkillCategory;
  level: number;
  endorsedBy: number;
};

export type Priority = "high" | "medium" | "low";

export type SkillGap = {
  skill: string;
  currentLevel: number;
  requiredLevel: number;
  priority: Priority;
};

export type GigOpportunity = {
  id: string;
  title: string;
  department: string;
  duration: string;
  skillsNeeded: string[];
  applicants: number;
  deadline: string;
  isHot?: boolean;
};

export type CareerPathStep = {
  role: string;
  timeline: string;
  skillsRequired: string[];
  isCurrent?: boolean;
  isNext?: boolean;
};

export type LearningCourse = {
  id: string;
  title: string;
  provider: string;
  duration: string;
  progress: number;
  skillGap: string;
  rating: number;
  gradientColors: [string, string];
};

export type Availability = "available" | "busy" | "full";

export type Mentor = {
  id: string;
  name: string;
  role: string;
  department: string;
  expertise: string[];
  availability: Availability;
  menteesCount: number;
  rating: number;
  avatar: string;
  gradientColors: [string, string];
};

export type TabId = "skills" | "gigs" | "career" | "learn" | "mentors";
