import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type GoalStatus =
  | "goals_pending"
  | "goals_set"
  | "rated"
  | "closed";

export type ReviewStatus = "scheduled" | "pending" | "completed";

export type KeyResult = {
  title: string;
  description: string;
  weight: number;
  rating?: number;
};

export type Goal = {
  id: number;
  title: string;
  description: string;
  category: string;
  progress: number;
  status: GoalStatus;
  owner: string;
  ownerAvatar: string;
  dueDate: string;
  color: string;
  keyResults: KeyResult[];
  finalRating?: number;
};

export type Review = {
  id: number;
  employee: string;
  role: string;
  rating: number;
  lastReview: string;
  nextReview: string;
  status: ReviewStatus;
  avatar: string;
};

export type Feedback = {
  type: string;
  count: number;
  percentage: number;
  color: string;
};

export const GOALS: Goal[] = [
  {
    id: 1,
    title: "Increase team productivity by 15%",
    description: "Implement tools and processes to boost overall team output",
    category: "Team Goals",
    progress: 72,
    status: "goals_set",
    owner: "Sarah Chen",
    ownerAvatar: "SC",
    dueDate: "Q2 2026",
    color: "#22C55E",
    keyResults: [
      {
        title: "Deploy project management tool",
        description: "Roll out Asana/Jira to all teams",
        weight: 35,
        rating: 4,
      },
      {
        title: "Reduce meeting time by 20%",
        description: "Implement async updates and shorter standups",
        weight: 35,
        rating: 3,
      },
      {
        title: "Complete async workflow training",
        description: "Train all staff on remote collaboration",
        weight: 30,
      },
    ],
    finalRating: 3.55,
  },
  {
    id: 2,
    title: "Complete leadership certification",
    description: "Obtain advanced leadership credentials for career growth",
    category: "Personal Development",
    progress: 45,
    status: "goals_set",
    owner: "You",
    ownerAvatar: "ME",
    dueDate: "Mar 2026",
    color: "#FF5A1F",
    keyResults: [
      {
        title: "Finish Module 1-3",
        description: "Complete foundational leadership modules",
        weight: 40,
      },
      {
        title: "Complete capstone project",
        description: "Submit and present final capstone work",
        weight: 35,
      },
      {
        title: "Pass final assessment",
        description: "Achieve passing score on certification exam",
        weight: 25,
      },
    ],
  },
  {
    id: 3,
    title: "Improve employee engagement score",
    description: "Drive measurable improvements in workplace satisfaction metrics",
    category: "HR Initiative",
    progress: 90,
    status: "rated",
    owner: "HR Team",
    ownerAvatar: "HR",
    dueDate: "Q1 2026",
    color: "#0E0F0C",
    keyResults: [
      {
        title: "eNPS score > 70",
        description: "Achieve target employee net promoter score",
        weight: 40,
        rating: 5,
      },
      {
        title: "90% survey participation",
        description: "Maximize engagement survey response rate",
        weight: 30,
        rating: 4,
      },
      {
        title: "Launch recognition program",
        description: "Implement peer-to-peer recognition system",
        weight: 30,
        rating: 5,
      },
    ],
    finalRating: 4.7,
  },
];

export const REVIEWS: Review[] = [
  {
    id: 1,
    employee: "Sarah Chen",
    role: "Senior Developer",
    rating: 4.8,
    lastReview: "Jan 15, 2026",
    nextReview: "Apr 15, 2026",
    status: "scheduled",
    avatar: "SC",
  },
  {
    id: 2,
    employee: "Marcus Johnson",
    role: "Product Designer",
    rating: 4.5,
    lastReview: "Dec 10, 2025",
    nextReview: "Mar 10, 2026",
    status: "pending",
    avatar: "MJ",
  },
  {
    id: 3,
    employee: "Emily Rodriguez",
    role: "Marketing Lead",
    rating: 4.9,
    lastReview: "Feb 1, 2026",
    nextReview: "May 1, 2026",
    status: "completed",
    avatar: "ER",
  },
];

export const FEEDBACK_SUMMARY: Feedback[] = [
  { type: "Positive", count: 24, percentage: 80, color: "#22C55E" },
  { type: "Constructive", count: 5, percentage: 17, color: "#FF5A1F" },
  { type: "Needs Attention", count: 1, percentage: 3, color: "#EF4444" },
];

export const STATUS_CONFIG: Record<
  GoalStatus | ReviewStatus,
  { bg: string; color: string; text: string }
> = {
  goals_pending: { bg: "rgba(138, 138, 130, 0.12)", color: "#8A8A82", text: "Pending" },
  goals_set: { bg: "rgba(255, 90, 31, 0.12)", color: "#FF5A1F", text: "In Progress" },
  rated: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Rated" },
  closed: { bg: "rgba(14, 15, 12, 0.12)", color: "#0E0F0C", text: "Closed" },
  scheduled: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Scheduled" },
  pending: { bg: "rgba(138, 138, 130, 0.12)", color: "#8A8A82", text: "Pending" },
  completed: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Done" },
};
