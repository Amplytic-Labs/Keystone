import type {
  Skill,
  SkillGap,
  GigOpportunity,
  CareerPathStep,
  LearningCourse,
  Mentor,
  TabId,
} from "./types";

export const MY_SKILLS: Skill[] = [
  { id: "1", name: "React/Next.js", category: "technical", level: 85, endorsedBy: 12 },
  { id: "2", name: "TypeScript", category: "technical", level: 78, endorsedBy: 8 },
  { id: "3", name: "Node.js", category: "technical", level: 72, endorsedBy: 6 },
  { id: "4", name: "Python", category: "technical", level: 55, endorsedBy: 3 },
  { id: "5", name: "System Design", category: "technical", level: 45, endorsedBy: 2 },
  { id: "6", name: "Team Collaboration", category: "soft-skills", level: 90, endorsedBy: 15 },
  { id: "7", name: "Communication", category: "soft-skills", level: 82, endorsedBy: 11 },
  { id: "8", name: "Problem Solving", category: "soft-skills", level: 88, endorsedBy: 9 },
  { id: "9", name: "Mentoring", category: "leadership", level: 60, endorsedBy: 4 },
  { id: "10", name: "Project Management", category: "leadership", level: 50, endorsedBy: 3 },
];

export const SKILL_GAPS: SkillGap[] = [
  { skill: "System Design", currentLevel: 45, requiredLevel: 80, priority: "high" },
  { skill: "Cloud Architecture (AWS)", currentLevel: 30, requiredLevel: 75, priority: "high" },
  { skill: "Team Leadership", currentLevel: 50, requiredLevel: 85, priority: "medium" },
  { skill: "Strategic Planning", currentLevel: 35, requiredLevel: 70, priority: "medium" },
  { skill: "Data Analytics", currentLevel: 40, requiredLevel: 65, priority: "low" },
];

export const GIG_OPPORTUNITIES: GigOpportunity[] = [
  {
    id: "1",
    title: "AI Chatbot Integration",
    department: "Product Engineering",
    duration: "6 weeks",
    skillsNeeded: ["Python", "NLP", "React"],
    applicants: 4,
    deadline: "Mar 28",
    isHot: true,
  },
  {
    id: "2",
    title: "Design System Revamp",
    department: "Design & UX",
    duration: "8 weeks",
    skillsNeeded: ["TypeScript", "UI/UX", "Storybook"],
    applicants: 7,
    deadline: "Apr 5",
  },
  {
    id: "3",
    title: "Mobile App Performance",
    department: "Platform Team",
    duration: "4 weeks",
    skillsNeeded: ["React Native", "Performance"],
    applicants: 3,
    deadline: "Mar 20",
  },
];

export const CAREER_PATH: CareerPathStep[] = [
  {
    role: "Senior Software Engineer",
    timeline: "Current Role",
    skillsRequired: ["React", "TypeScript", "Code Review"],
    isCurrent: true,
  },
  {
    role: "Staff Engineer",
    timeline: "12-18 months",
    skillsRequired: ["System Design", "Tech Leadership", "Architecture"],
    isNext: true,
  },
  {
    role: "Principal Engineer",
    timeline: "3-4 years",
    skillsRequired: ["Strategy", "Cross-team Influence", "Innovation"],
  },
];

export const LEARNING_COURSES: LearningCourse[] = [
  {
    id: "1",
    title: "System Design Masterclass",
    provider: "LinkedIn Learning",
    duration: "12 hours",
    progress: 35,
    skillGap: "System Design",
    rating: 4.8,
    gradientColors: ["#6366F1", "#8B5CF6"],
  },
  {
    id: "2",
    title: "AWS Solutions Architect",
    provider: "Coursera",
    duration: "40 hours",
    progress: 15,
    skillGap: "Cloud Architecture",
    rating: 4.9,
    gradientColors: ["#FF9500", "#FF6B00"],
  },
  {
    id: "3",
    title: "Engineering Leadership",
    provider: "Internal L&D",
    duration: "8 hours",
    progress: 0,
    skillGap: "Team Leadership",
    rating: 4.7,
    gradientColors: ["#22C55E", "#16A34A"],
  },
];

export const SUGGESTED_MENTORS: Mentor[] = [
  {
    id: "1",
    name: "Sarah Chen",
    role: "Principal Engineer",
    department: "Platform",
    expertise: ["System Design", "Architecture", "Career Growth"],
    availability: "available",
    menteesCount: 2,
    rating: 4.9,
    avatar: "SC",
    gradientColors: ["#6366F1", "#8B5CF6"],
  },
  {
    id: "2",
    name: "Marcus Johnson",
    role: "Engineering Manager",
    department: "Core Product",
    expertise: ["Leadership", "Team Building", "Strategy"],
    availability: "busy",
    menteesCount: 4,
    rating: 4.8,
    avatar: "MJ",
    gradientColors: ["#6366F1", "#8B5CF6"],
  },
  {
    id: "3",
    name: "Priya Patel",
    role: "Staff Engineer",
    department: "Infrastructure",
    expertise: ["Cloud", "DevOps", "AWS"],
    availability: "available",
    menteesCount: 1,
    rating: 4.9,
    avatar: "PP",
    gradientColors: ["#6366F1", "#8B5CF6"],
  },
];

export const MARKETPLACE_STATS = {
  totalSkills: 24,
  endorsementsReceived: 73,
  coursesCompleted: 8,
  gigsParticipated: 5,
  skillScore: 78,
  rankPercentile: 87,
};

export const CATEGORY_CONFIG: Record<
  "technical" | "soft-skills" | "leadership",
  { label: string; color: string; bgColor: string; iconName: "code" | "heart" | "shield" }
> = {
  technical: {
    label: "Technical",
    color: "#6366F1",
    bgColor: "rgba(99, 102, 241, 0.12)",
    iconName: "code",
  },
  "soft-skills": {
    label: "Soft Skills",
    color: "#22C55E",
    bgColor: "rgba(34, 197, 94, 0.12)",
    iconName: "heart",
  },
  leadership: {
    label: "Leadership",
    color: "#F59E0B",
    bgColor: "rgba(245, 158, 11, 0.12)",
    iconName: "shield",
  },
};

export const PRIORITY_CONFIG: Record<
  "high" | "medium" | "low",
  { color: string; label: string }
> = {
  high: { color: "#EF4444", label: "Critical" },
  medium: { color: "#F59E0B", label: "Important" },
  low: { color: "#22C55E", label: "Nice-to-have" },
};

export const TABS: { id: TabId; label: string; iconName: "layers" | "briefcase" | "trending-up" | "book-open" | "users" }[] = [
  { id: "skills", label: "My Skills", iconName: "layers" },
  { id: "gigs", label: "Gigs", iconName: "briefcase" },
  { id: "career", label: "Career", iconName: "trending-up" },
  { id: "learn", label: "Learn", iconName: "book-open" },
  { id: "mentors", label: "Mentors", iconName: "users" },
];

export const CATEGORY_FILTERS = [
  { id: "all", label: "All Skills" },
  { id: "technical", label: "Technical" },
  { id: "soft-skills", label: "Soft Skills" },
  { id: "leadership", label: "Leadership" },
];
