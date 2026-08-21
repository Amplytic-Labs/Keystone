import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

type IconName = ComponentProps<typeof Feather>["name"];

export type MoodOption = {
  emoji: string;
  label: string;
  value: number;
  color: string;
};

export type Challenge = {
  id: number;
  title: string;
  iconName: IconName;
  progress: number;
  target: number;
  current: number;
  unit: string;
  color: string;
  bgColor: string;
};

export type WellnessResource = {
  id: number;
  title: string;
  iconName: IconName;
  description: string;
  color: string;
  bgColor: string;
};

export type WellnessBadge = {
  id: number;
  name: string;
  iconName: IconName;
  earned: boolean;
  date: string | null;
  color: string;
};

export type MoodHistoryEntry = {
  day: string;
  mood: number | null;
  label: string | null;
};

export const MOOD_OPTIONS: MoodOption[] = [
  { emoji: "🤩", label: "Amazing", value: 5, color: "#FFD700" },
  { emoji: "😊", label: "Good", value: 4, color: "#22C55E" },
  { emoji: "😐", label: "Okay", value: 3, color: "#F59E0B" },
  { emoji: "😔", label: "Low", value: 2, color: "#3B82F6" },
  { emoji: "😤", label: "Stressed", value: 1, color: "#EF4444" },
];

export const CHALLENGES: Challenge[] = [
  {
    id: 1,
    title: "10K Steps Challenge",
    iconName: "activity",
    progress: 72,
    target: 10000,
    current: 7200,
    unit: "steps",
    color: "#22C55E",
    bgColor: "#DCFCE7",
  },
  {
    id: 2,
    title: "Mindfulness Minutes",
    iconName: "zap",
    progress: 45,
    target: 20,
    current: 9,
    unit: "min",
    color: "#8B5CF6",
    bgColor: "#EDE9FE",
  },
  {
    id: 3,
    title: "Hydration Tracker",
    iconName: "droplet",
    progress: 60,
    target: 8,
    current: 5,
    unit: "glasses",
    color: "#0EA5E9",
    bgColor: "#E0F2FE",
  },
  {
    id: 4,
    title: "Sleep Goal",
    iconName: "moon",
    progress: 85,
    target: 8,
    current: 6.8,
    unit: "hours",
    color: "#6366F1",
    bgColor: "#EEEDFF",
  },
];

export const RESOURCES: WellnessResource[] = [
  {
    id: 1,
    title: "Mental Health Support",
    iconName: "heart",
    description: "24/7 confidential counseling",
    color: "#EC4899",
    bgColor: "#FCE7F3",
  },
  {
    id: 2,
    title: "Employee Assistance Program",
    iconName: "phone",
    description: "Free professional support",
    color: "#F59E0B",
    bgColor: "#FEF3C7",
  },
  {
    id: 3,
    title: "Meditation Resources",
    iconName: "zap",
    description: "Guided sessions & more",
    color: "#8B5CF6",
    bgColor: "#EDE9FE",
  },
  {
    id: 4,
    title: "Fitness Subsidies",
    iconName: "activity",
    description: "$50 gym reimbursement",
    color: "#10B981",
    bgColor: "#D1FAE5",
  },
];

export const WELLNESS_BADGES: WellnessBadge[] = [
  { id: 1, name: "First Check-in", iconName: "star", earned: true, date: "Mar 1", color: "#FFD700" },
  { id: 2, name: "Week Warrior", iconName: "star", earned: true, date: "Mar 7", color: "#FF6B35" },
  { id: 3, name: "Mindful Master", iconName: "zap", earned: true, date: "Mar 10", color: "#8B5CF6" },
  { id: 4, name: "Hydration Hero", iconName: "droplet", earned: false, date: null, color: "#0EA5E9" },
  { id: 5, name: "Sleep Champion", iconName: "moon", earned: false, date: null, color: "#6366F1" },
  { id: 6, name: "Step Star", iconName: "award", earned: false, date: null, color: "#22C55E" },
];

export const MOOD_HISTORY: MoodHistoryEntry[] = [
  { day: "Mon", mood: 4, label: "Good" },
  { day: "Tue", mood: 5, label: "Amazing" },
  { day: "Wed", mood: 3, label: "Okay" },
  { day: "Thu", mood: 4, label: "Good" },
  { day: "Fri", mood: 5, label: "Amazing" },
  { day: "Sat", mood: 4, label: "Good" },
  { day: "Sun", mood: null, label: null },
];

export const WELLNESS_SCORE = 78;
export const STREAK_DAYS = 12;
export const PERSONAL_BEST_STREAK = 18;

export const getScoreColor = (score: number) => {
  if (score >= 80) return "#22C55E";
  if (score >= 60) return "#F59E0B";
  return "#EF4444";
};

export const getScoreLabel = (score: number) => {
  if (score >= 80) return "Thriving";
  if (score >= 60) return "Doing Well";
  if (score >= 40) return "Room to Grow";
  return "Needs Attention";
};

export const getMoodMessage = (moodValue: number) => {
  const messages: Record<number, string> = {
    5: "You're radiating positivity! Keep shining! ✨",
    4: "Great energy today! You've got this!",
    3: "Taking it one day at a time. That's okay!",
    2: "Be gentle with yourself. Tomorrow is a new day.",
    1: "It's okay to not be okay. We're here for you.",
  };
  return messages[moodValue] ?? "";
};
