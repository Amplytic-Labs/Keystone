import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type CandidateStatus =
  | "interviewed"
  | "screening"
  | "applied"
  | "offered"
  | "hired";

export type SourceType = "linkedin" | "referral" | "website" | "agency";

export type Candidate = {
  id: string;
  name: string;
  initials: string;
  role: string;
  status: CandidateStatus;
  statusLabel: string;
  statusColor: string;
  appliedLabel: string;
  appliedAgo: string;
  source: SourceType;
  sourceLabel: string;
  gradientStart: string;
  gradientEnd: string;
  expandable?: boolean;
  interviewNotes?: string;
  notesUpdatedLabel?: string;
  hasOfferAction?: boolean;
};

export const PIPELINE_STATS = [
  { label: "Applied", value: 8, isHighlighted: false },
  { label: "Screening", value: 5, isHighlighted: false },
  { label: "Interviewed", value: 3, isHighlighted: true },
  { label: "Hired", value: 2, isHighlighted: true },
] as const;

export const STAGE_FILTERS = [
  "All Candidates",
  "Applied",
  "Screening",
  "Interviewed",
  "Offered",
  "Hired",
];

export const CANDIDATES: Candidate[] = [
  {
    id: "jessica",
    name: "Jessica Lee",
    initials: "JL",
    role: "UX Designer",
    status: "interviewed",
    statusLabel: "Interviewed - Round 2",
    statusColor: "#4F46E5",
    appliedLabel: "Interviewed",
    appliedAgo: "3 days ago",
    source: "linkedin",
    sourceLabel: "LinkedIn",
    gradientStart: "#FF5A1F",
    gradientEnd: "#FF8A5C",
    expandable: true,
    interviewNotes:
      "Strong portfolio with excellent UX case studies. Demonstrated deep understanding of user research methodologies. Good cultural fit.",
    notesUpdatedLabel: "Updated 2 days ago",
    hasOfferAction: true,
  },
  {
    id: "ryan",
    name: "Ryan Thompson",
    initials: "RT",
    role: "Backend Developer",
    status: "screening",
    statusLabel: "In Screening",
    statusColor: "#D97706",
    appliedLabel: "Screening",
    appliedAgo: "5 days ago",
    source: "referral",
    sourceLabel: "Referral",
    gradientStart: "#6366F1",
    gradientEnd: "#8B5CF6",
  },
  {
    id: "aisha",
    name: "Aisha Patel",
    initials: "AP",
    role: "Marketing Manager",
    status: "applied",
    statusLabel: "📝 New Application",
    statusColor: "#059669",
    appliedLabel: "Applied",
    appliedAgo: "1 day ago",
    source: "website",
    sourceLabel: "Website",
    gradientStart: "#10B981",
    gradientEnd: "#34D399",
  },
  {
    id: "tom",
    name: "Tom Wilson",
    initials: "TW",
    role: "Sales Director",
    status: "offered",
    statusLabel: "✉️ Offer Sent",
    statusColor: "#65A30D",
    appliedLabel: "Offered",
    appliedAgo: "2 weeks ago",
    source: "agency",
    sourceLabel: "Agency",
    gradientStart: "#FF5A1F",
    gradientEnd: "#FF8A5C",
  },
  {
    id: "maria",
    name: "Maria Garcia",
    initials: "MG",
    role: "Product Designer",
    status: "interviewed",
    statusLabel: "Interviewed - Round 1",
    statusColor: "#4F46E5",
    appliedLabel: "Interviewed",
    appliedAgo: "1 week ago",
    source: "linkedin",
    sourceLabel: "LinkedIn",
    gradientStart: "#EC4899",
    gradientEnd: "#F472B6",
    expandable: true,
    interviewNotes:
      "Creative problem solver. Impressive design system experience. Needs more exposure to enterprise projects.",
    notesUpdatedLabel: "Updated 5 days ago",
  },
  {
    id: "james",
    name: "James Chen",
    initials: "JC",
    role: "Data Analyst",
    status: "applied",
    statusLabel: "📝 New Application",
    statusColor: "#059669",
    appliedLabel: "Applied",
    appliedAgo: "Today",
    source: "referral",
    sourceLabel: "Referral",
    gradientStart: "#0EA5E9",
    gradientEnd: "#38BDF8",
  },
];

export const OPEN_POSITIONS = [
  {
    id: "pos-1",
    title: "UX Designer",
    department: "Engineering",
    candidates: 2,
  },
  {
    id: "pos-2",
    title: "Backend Developer",
    department: "Engineering",
    candidates: 1,
  },
  {
    id: "pos-3",
    title: "Marketing Manager",
    department: "Marketing",
    candidates: 1,
  },
];

export const SOURCE_OPTIONS = [
  "Select source...",
  "Direct Application",
  "LinkedIn",
  "Employee Referral",
  "Recruiting Agency",
  "Job Board",
  "Other",
];
