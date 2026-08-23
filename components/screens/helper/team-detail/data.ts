import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type TeamMemberStatus =
  | "available"
  | "in-meeting"
  | "on-leave"
  | "active"
  | "focus-time";

export type TeamMember = {
  id: number;
  name: string;
  role: string;
  initials: string;
  avatarColor: string;
  status: TeamMemberStatus;
  statusText: string;
  statusDotColor: string;
};

export type TeamStat = {
  iconName: IconName;
  value: string;
  label: string;
  change: string;
};

export type ActiveProject = {
  name: string;
  progress: number;
  status: "on-track" | "at-risk";
  color: string;
};

export type TeamEvent = {
  title: string;
  time: string;
  type: "meeting" | "event" | "calendar";
};

export type TeamData = {
  name: string;
  leadName: string;
  leadRole: string;
  leadInitials: string;
  memberCount: number;
  managerCount: number;
  description: string;
  color: string;
};

export const TEAM_DATA: TeamData = {
  name: "Engineering",
  leadName: "Sarah Kim",
  leadRole: "Engineering Lead",
  leadInitials: "SK",
  memberCount: 12,
  managerCount: 2,
  description: "Platform & Infrastructure",
  color: "#0E0F0C",
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 1,
    name: "Marcus Chen",
    role: "Senior Developer",
    initials: "MC",
    avatarColor: "#FF5A1F",
    status: "available",
    statusText: "Available",
    statusDotColor: "#22C55E",
  },
  {
    id: 2,
    name: "Emily Rodriguez",
    role: "Tech Lead",
    initials: "ER",
    avatarColor: "#FF5A1F",
    status: "in-meeting",
    statusText: "In meeting",
    statusDotColor: "#F59E0B",
  },
  {
    id: 3,
    name: "James Wilson",
    role: "Developer",
    initials: "JW",
    avatarColor: "#0E0F0C",
    status: "on-leave",
    statusText: "On leave",
    statusDotColor: "#FF5A1F",
  },
  {
    id: 4,
    name: "Priya Patel",
    role: "Developer",
    initials: "PP",
    avatarColor: "#22C55E",
    status: "active",
    statusText: "Active",
    statusDotColor: "#22C55E",
  },
  {
    id: 5,
    name: "David Kim",
    role: "Senior Developer",
    initials: "DK",
    avatarColor: "#3B82F6",
    status: "focus-time",
    statusText: "Focus time",
    statusDotColor: "#8A8A82",
  },
];

export const TEAM_STATS: TeamStat[] = [
  { iconName: "users", value: "12", label: "Members", change: "+2 this month" },
  { iconName: "monitor", value: "3", label: "Open Roles", change: "Hiring" },
  { iconName: "check-circle", value: "94%", label: "Attendance", change: "+2% vs last m" },
  { iconName: "trending-up", value: "4.6", label: "Velocity", change: "Sprint 14" },
];

export const ACTIVE_PROJECTS: ActiveProject[] = [
  { name: "Platform Migration", progress: 72, status: "on-track", color: "#22C55E" },
  { name: "API Redesign", progress: 45, status: "at-risk", color: "#FF5A1F" },
  { name: "Mobile App v2", progress: 90, status: "on-track", color: "#0E0F0C" },
];

export const TEAM_EVENTS: TeamEvent[] = [
  { title: "Sprint Review", time: "Today, 3PM", type: "meeting" },
  { title: "Demo Day", time: "Fri, 11AM", type: "event" },
  { title: "1:1 with Sarah", time: "Tue, 10AM", type: "calendar" },
];
