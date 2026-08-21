import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type RecognitionType =
  | "star"
  | "go-getter"
  | "team-hero"
  | "problem-solver"
  | "culture-champion";

export type Reaction = {
  emoji: string;
  count: number;
};

export type Person = {
  name: string;
  initials: string;
};

export type Recognition = {
  id: number;
  from: Person;
  to: Person;
  type: RecognitionType;
  message: string;
  points: number;
  timeAgo: string;
  likes: number;
  isLiked: boolean;
  reactions: Reaction[];
};

export type Badge = {
  id: string;
  name: string;
  icon: string;
  description: string;
  earned: boolean;
  earnedDate?: string;
  color: string;
};

export type Reward = {
  id: number;
  name: string;
  description: string;
  pointsCost: number;
  iconName: IconName;
  category: string;
  available: boolean;
};

export type LeaderboardEntry = {
  rank: number;
  name: string;
  initials: string;
  points: number;
  recognitionsGiven: number;
  recognitionsReceived: number;
};

export type EmployeeListItem = {
  id: number;
  name: string;
  department: string;
  initials: string;
};

export type RecognitionTabId = "feed" | "badges" | "rewards" | "leaderboard";

export type TabConfig = {
  id: RecognitionTabId;
  label: string;
  iconName: IconName;
};

export const RECOGNITION_TYPES: Record<
  RecognitionType,
  {
    label: string;
    emoji: string;
    color: string;
    bgColor: string;
  }
> = {
  star: {
    label: "Star Player",
    emoji: "🌟",
    color: "#F59E0B",
    bgColor: "rgba(245, 158, 11, 0.12)",
  },
  "go-getter": {
    label: "Go-Getter",
    emoji: "🚀",
    color: "#8B5CF6",
    bgColor: "rgba(139, 92, 246, 0.12)",
  },
  "team-hero": {
    label: "Team Hero",
    emoji: "💪",
    color: "#10B981",
    bgColor: "rgba(16, 185, 129, 0.12)",
  },
  "problem-solver": {
    label: "Problem Solver",
    emoji: "🎯",
    color: "#EF4444",
    bgColor: "rgba(239, 68, 68, 0.12)",
  },
  "culture-champion": {
    label: "Culture Champion",
    emoji: "❤️",
    color: "#EC4899",
    bgColor: "rgba(236, 72, 153, 0.12)",
  },
};

export const RECOGNITIONS: Recognition[] = [
  {
    id: 1,
    from: { name: "Sarah Chen", initials: "SC" },
    to: { name: "John Martinez", initials: "JM" },
    type: "star",
    message:
      "Incredible teamwork on Project Alpha! John went above and beyond to ensure we met our deadline while maintaining exceptional quality.",
    points: 50,
    timeAgo: "2 hours ago",
    likes: 12,
    isLiked: false,
    reactions: [
      { emoji: "🎉", count: 8 },
      { emoji: "❤️", count: 3 },
      { emoji: "👏", count: 1 },
    ],
  },
  {
    id: 2,
    from: { name: "Mike Johnson", initials: "MJ" },
    to: { name: "Emily Rodriguez", initials: "ER" },
    type: "team-hero",
    message:
      "Emily organized the most amazing team building event! Everyone had a blast and team morale is at an all-time high! 🎊",
    points: 35,
    timeAgo: "5 hours ago",
    likes: 18,
    isLiked: true,
    reactions: [
      { emoji: "🔥", count: 10 },
      { emoji: "💪", count: 5 },
      { emoji: "🙌", count: 3 },
    ],
  },
  {
    id: 3,
    from: { name: "Lisa Park", initials: "LP" },
    to: { name: "David Kim", initials: "DK" },
    type: "problem-solver",
    message:
      "David saved us hours of work by automating our reporting process. Absolute genius move! The whole team is grateful!",
    points: 45,
    timeAgo: "Yesterday",
    likes: 24,
    isLiked: false,
    reactions: [
      { emoji: "🧠", count: 15 },
      { emoji: "🚀", count: 6 },
      { emoji: "⭐", count: 3 },
    ],
  },
  {
    id: 4,
    from: { name: "Alex Turner", initials: "AT" },
    to: { name: "Maria Garcia", initials: "MG" },
    type: "culture-champion",
    message:
      "Maria always makes new team members feel welcome. Her kindness and inclusivity embody everything we stand for! 💖",
    points: 30,
    timeAgo: "Yesterday",
    likes: 31,
    isLiked: true,
    reactions: [
      { emoji: "❤️", count: 20 },
      { emoji: "🤗", count: 7 },
      { emoji: "✨", count: 4 },
    ],
  },
  {
    id: 5,
    from: { name: "Jordan Lee", initials: "JL" },
    to: { name: "Chris Taylor", initials: "CT" },
    type: "go-getter",
    message:
      "Chris crushed the Q1 sales targets by 150%! This kind of drive and determination is truly inspiring to everyone on the team.",
    points: 50,
    timeAgo: "2 days ago",
    likes: 42,
    isLiked: false,
    reactions: [
      { emoji: "🏆", count: 25 },
      { emoji: "💰", count: 10 },
      { emoji: "🔥", count: 7 },
    ],
  },
];

export const BADGES: Badge[] = [
  {
    id: "first-recognition",
    name: "First Recognition",
    icon: "🎖️",
    description: "Give your first recognition",
    earned: true,
    earnedDate: "Jan 2024",
    color: "#FFD700",
  },
  {
    id: "star-giver",
    name: "Star Giver",
    icon: "⭐",
    description: "Give 10 Star Player awards",
    earned: true,
    earnedDate: "Feb 2024",
    color: "#F59E0B",
  },
  {
    id: "team-player",
    name: "Team Player",
    icon: "🤝",
    description: "Receive 5 Team Hero badges",
    earned: true,
    earnedDate: "Mar 2024",
    color: "#10B981",
  },
  {
    id: "recognition-master",
    name: "Recognition Master",
    icon: "👑",
    description: "Give 50 total recognitions",
    earned: false,
    color: "#8B5CF6",
  },
  {
    id: "month-streak",
    name: "Monthly Streak",
    icon: "🔥",
    description: "Give recognition for 30 days straight",
    earned: true,
    earnedDate: "Current",
    color: "#EF4444",
  },
  {
    id: "appreciated",
    name: "Most Appreciated",
    icon: "💎",
    description: "Receive 100+ likes on your recognitions",
    earned: false,
    color: "#06B6D4",
  },
  {
    id: "variety-show",
    name: "Variety Show",
    icon: "🌈",
    description: "Use all 5 recognition types",
    earned: true,
    earnedDate: "Mar 2024",
    color: "#EC4899",
  },
  {
    id: "generous",
    name: "Generous Soul",
    icon: "💝",
    description: "Award 500+ total points",
    earned: false,
    color: "#F43F5E",
  },
  {
    id: "early-bird",
    name: "Early Bird",
    icon: "🐦",
    description: "Give first recognition of the month 3 times",
    earned: true,
    earnedDate: "Feb 2024",
    color: "#84CC16",
  },
  {
    id: "social-butterfly",
    name: "Social Butterfly",
    icon: "🦋",
    description: "Recognize people from 5 different departments",
    earned: false,
    color: "#A855F7",
  },
];

export const REWARDS: Reward[] = [
  {
    id: 1,
    name: "$25 Amazon Gift Card",
    description: "Digital gift card for Amazon.com",
    pointsCost: 500,
    iconName: "shopping-bag",
    category: "Gift Cards",
    available: true,
  },
  {
    id: 2,
    name: "Extra Day Off",
    description: "One additional PTO day (manager approval required)",
    pointsCost: 1000,
    iconName: "calendar",
    category: "Time Off",
    available: true,
  },
  {
    id: 3,
    name: "Lunch with CEO",
    description: "Exclusive lunch with our CEO at a nice restaurant",
    pointsCost: 2000,
    iconName: "coffee",
    category: "Experiences",
    available: true,
  },
  {
    id: 4,
    name: "Premium Coffee Month",
    description: "Free premium coffee for a full month",
    pointsCost: 300,
    iconName: "coffee",
    category: "Perks",
    available: true,
  },
  {
    id: 5,
    name: "Online Course",
    description: "$100 towards any online learning platform",
    pointsCost: 750,
    iconName: "book-open",
    category: "Development",
    available: true,
  },
  {
    id: 6,
    name: "Premium Headphones",
    description: "Noise-cancelling headphones for focus time",
    pointsCost: 3000,
    iconName: "music",
    category: "Tech",
    available: true,
  },
  {
    id: 7,
    name: "Team Pizza Party",
    description: "Pizza party for your entire team!",
    pointsCost: 2500,
    iconName: "gift",
    category: "Team",
    available: true,
  },
  {
    id: 8,
    name: "Gaming Console",
    description: "Latest gaming console of your choice",
    pointsCost: 10000,
    iconName: "tv",
    category: "Premium",
    available: false,
  },
  {
    id: 9,
    name: "Weekend Getaway",
    description: "2-night hotel stay at a destination of choice",
    pointsCost: 8000,
    iconName: "navigation",
    category: "Premium",
    available: true,
  },
];

export const LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    name: "Sarah Chen",
    initials: "SC",
    points: 2450,
    recognitionsGiven: 42,
    recognitionsReceived: 38,
  },
  {
    rank: 2,
    name: "Mike Johnson",
    initials: "MJ",
    points: 2180,
    recognitionsGiven: 38,
    recognitionsReceived: 35,
  },
  {
    rank: 3,
    name: "Emily Rodriguez",
    initials: "ER",
    points: 1950,
    recognitionsGiven: 35,
    recognitionsReceived: 41,
  },
  {
    rank: 4,
    name: "David Kim",
    initials: "DK",
    points: 1720,
    recognitionsGiven: 30,
    recognitionsReceived: 28,
  },
  {
    rank: 5,
    name: "Lisa Park",
    initials: "LP",
    points: 1580,
    recognitionsGiven: 28,
    recognitionsReceived: 32,
  },
  {
    rank: 6,
    name: "Alex Turner",
    initials: "AT",
    points: 1420,
    recognitionsGiven: 25,
    recognitionsReceived: 22,
  },
  {
    rank: 7,
    name: "Maria Garcia",
    initials: "MG",
    points: 1280,
    recognitionsGiven: 22,
    recognitionsReceived: 29,
  },
  {
    rank: 8,
    name: "Jordan Lee",
    initials: "JL",
    points: 1150,
    recognitionsGiven: 20,
    recognitionsReceived: 18,
  },
  {
    rank: 9,
    name: "Chris Taylor",
    initials: "CT",
    points: 980,
    recognitionsGiven: 18,
    recognitionsReceived: 24,
  },
  {
    rank: 10,
    name: "Taylor Swift",
    initials: "TS",
    points: 850,
    recognitionsGiven: 15,
    recognitionsReceived: 16,
  },
];

export const EMPLOYEE_LIST: EmployeeListItem[] = [
  { id: 1, name: "Sarah Chen", department: "Engineering", initials: "SC" },
  { id: 2, name: "John Martinez", department: "Design", initials: "JM" },
  { id: 3, name: "Emily Rodriguez", department: "Marketing", initials: "ER" },
  { id: 4, name: "David Kim", department: "Engineering", initials: "DK" },
  { id: 5, name: "Lisa Park", department: "Product", initials: "LP" },
  { id: 6, name: "Alex Turner", department: "Sales", initials: "AT" },
  { id: 7, name: "Maria Garcia", department: "HR", initials: "MG" },
  { id: 8, name: "Chris Taylor", department: "Sales", initials: "CT" },
  { id: 9, name: "Jordan Lee", department: "Engineering", initials: "JL" },
  { id: 10, name: "Taylor Swift", department: "Marketing", initials: "TS" },
];

export const REWARD_CATEGORIES: string[] = [
  "All",
  "Gift Cards",
  "Experiences",
  "Perks",
  "Development",
  "Tech",
];

export const POINTS_PRESETS: number[] = [10, 25, 50, 75, 100];

export const MY_STATS = {
  pointsThisMonth: 320,
  recognitionsReceived: 8,
  recognitionsGiven: 12,
  leaderboardRank: 7,
};

export const RECOGNITION_TABS: TabConfig[] = [
  { id: "feed", label: "Feed", iconName: "heart" },
  { id: "badges", label: "Badges", iconName: "award" },
  { id: "rewards", label: "Rewards", iconName: "gift" },
  { id: "leaderboard", label: "Top 10", iconName: "star" },
];

export const AVATAR_GRADIENTS: string[] = [
  "#667eea",
  "#f5576c",
  "#00f2fe",
  "#38f9d7",
  "#fee140",
  "#fed6e3",
];

export const getAvatarGradient = (initials: string) => {
  const code = initials.charCodeAt(0) || 65;
  return AVATAR_GRADIENTS[code % AVATAR_GRADIENTS.length];
};
