import type { Survey, SurveyResult, QuickPoll } from "./types";

export const ACTIVE_SURVEYS: Survey[] = [
  {
    id: 1,
    title: "Q1 Engagement Survey",
    description: "Share your thoughts on workplace satisfaction",
    endsIn: "5 days",
    responseRate: 68,
    status: "in-progress",
    category: "Engagement",
  },
  {
    id: 2,
    title: "Pulse Check: Work-Life Balance",
    description: "Quick feedback on current workload",
    endsIn: "2 days",
    responseRate: 45,
    status: "urgent",
    category: "Pulse",
  },
];

export const RECENT_RESULTS: SurveyResult[] = [
  {
    id: 1,
    title: "Annual Benefits Review",
    completedDate: "Feb 28",
    satisfaction: 92,
    responses: 234,
    chartData: [78, 85, 92, 88, 95],
  },
  {
    id: 2,
    title: "Manager Effectiveness 360\u00B0",
    completedDate: "Feb 15",
    rating: 4.2,
    maxRating: 5,
    participants: 48,
  },
];

export const QUICK_POLL: QuickPoll = {
  question: "How would you rate this week's all-hands meeting?",
  options: [
    { id: 1, emoji: "\uD83D\uDFE2", label: "Great", votes: 89, percentage: 52 },
    { id: 2, emoji: "\uD83D\uDFE1", label: "Okay", votes: 56, percentage: 33 },
    { id: 3, emoji: "\uD83D\uDD34", label: "Needs Work", votes: 26, percentage: 15 },
  ],
  totalVotes: 171,
};

export const NPS_SCORE = 42;
export const NPS_TREND = "+8 from last quarter";
export const NPS_PARTICIPATION = "87% participation (216/248)";
