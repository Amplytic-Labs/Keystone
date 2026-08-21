export type CourseStatus = "in-progress" | "completed" | "not-started";

export type Course = {
  id: number;
  title: string;
  category: string;
  duration: string;
  enrolled: number;
  progress: number;
  status: CourseStatus;
  color: string;
  gradientStart: string;
  gradientEnd: string;
};

export type TrainingStat = {
  value: string;
  label: string;
  iconName: "book-open" | "trending-up" | "users";
  color: string;
};

export type Session = {
  id: number;
  title: string;
  date: string;
  time: string;
  attendees: number;
};

export const CATEGORIES: string[] = [
  "All",
  "Management",
  "Technical",
  "Compliance",
  "Soft Skills",
];

export const TRAINING_STATS: TrainingStat[] = [
  { value: "12", label: "Courses", iconName: "book-open", color: "#0E0F0C" },
  { value: "68%", label: "Avg Completion", iconName: "trending-up", color: "#22C55E" },
  { value: "24", label: "In Progress", iconName: "users", color: "#FF5A1F" },
];

export const UPCOMING_SESSIONS: Session[] = [
  {
    id: 1,
    title: "Workshop: Remote Team Management",
    date: "Today",
    time: "2:00 PM",
    attendees: 12,
  },
  {
    id: 2,
    title: "Live Q&A: Performance Reviews",
    date: "Tomorrow",
    time: "10:00 AM",
    attendees: 28,
  },
];

export const COURSES: Course[] = [
  {
    id: 1,
    title: "Leadership Essentials",
    category: "Management",
    duration: "4 hours",
    enrolled: 24,
    progress: 68,
    status: "in-progress",
    color: "#FF5A1F",
    gradientStart: "#FF5A1F",
    gradientEnd: "#FF8A5C",
  },
  {
    id: 2,
    title: "DEI in the Workplace",
    category: "Compliance",
    duration: "2.5 hours",
    enrolled: 156,
    progress: 100,
    status: "completed",
    color: "#22C55E",
    gradientStart: "#22C55E",
    gradientEnd: "#4ADE80",
  },
  {
    id: 3,
    title: "Data-Driven Decision Making",
    category: "Analytics",
    duration: "6 hours",
    enrolled: 42,
    progress: 30,
    status: "in-progress",
    color: "#FF5A1F",
    gradientStart: "#FF5A1F",
    gradientEnd: "#FF8A5C",
  },
  {
    id: 4,
    title: "Effective Communication",
    category: "Soft Skills",
    duration: "3 hours",
    enrolled: 89,
    progress: 0,
    status: "not-started",
    color: "#8A8A82",
    gradientStart: "#8A8A82",
    gradientEnd: "#A8A8A2",
  },
];
