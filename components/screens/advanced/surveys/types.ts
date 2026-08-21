export type SurveyStatus = "in-progress" | "urgent" | "completed" | "draft";

export type Survey = {
  id: number;
  title: string;
  description: string;
  endsIn: string;
  responseRate: number;
  status: SurveyStatus;
  category: string;
};

export type SurveyResult = {
  id: number;
  title: string;
  completedDate: string;
  satisfaction?: number;
  responses?: number;
  chartData?: number[];
  rating?: number;
  maxRating?: number;
  participants?: number;
};

export type PollOption = {
  id: number;
  emoji: string;
  label: string;
  votes: number;
  percentage: number;
};

export type QuickPoll = {
  question: string;
  options: PollOption[];
  totalVotes: number;
};
