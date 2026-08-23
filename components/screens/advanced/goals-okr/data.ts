export type GoalStatus = "goals_pending" | "goals_set" | "rated" | "closed";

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
  progress: number;
  status: GoalStatus;
  owner: string;
  ownerAvatar: string;
  dueDate: string;
  keyResults: KeyResult[];
  finalRating?: number;
};

export const goalsData: Goal[] = [
  {
    id: 1,
    title: "Improve Employee Engagement",
    description: "Enhance overall employee satisfaction and retention through targeted initiatives",
    progress: 75,
    status: "goals_set",
    owner: "Sarah Chen",
    ownerAvatar: "SC",
    dueDate: "Mar 31, 2025",
    keyResults: [
      { title: "eNPS score > 70", description: "Achieve employee net promoter score above 70", weight: 35, rating: 4 },
      { title: "90% survey participation", description: "Get 90% of employees to complete engagement survey", weight: 30, rating: 3 },
      { title: "Launch wellness program", description: "Roll out company-wide wellness initiative", weight: 35, rating: 5 },
    ],
    finalRating: 4.05,
  },
  {
    id: 2,
    title: "Reduce Turnover Rate",
    description: "Implement retention strategies to reduce voluntary turnover by 20%",
    progress: 45,
    status: "goals_set",
    owner: "Marcus Johnson",
    ownerAvatar: "MJ",
    dueDate: "Jun 30, 2025",
    keyResults: [
      { title: "Exit interviews 100%", description: "Complete exit interviews for all departing employees", weight: 40, rating: undefined },
      { title: "Stay interviews quarterly", description: "Conduct quarterly stay interviews with high performers", weight: 60, rating: undefined },
    ],
  },
  {
    id: 3,
    title: "Complete Compliance Training",
    description: "Ensure all staff complete mandatory compliance certifications",
    progress: 100,
    status: "rated",
    owner: "Emily Rodriguez",
    ownerAvatar: "ER",
    dueDate: "Feb 28, 2025",
    keyResults: [
      { title: "All staff complete GDPR training", description: "100% completion of GDPR awareness course", weight: 40, rating: 5 },
      { title: "Security awareness 100%", description: "Complete annual security training module", weight: 35, rating: 4 },
      { title: "Update policy documentation", description: "Revise and publish updated company policies", weight: 25, rating: 5 },
    ],
    finalRating: 4.65,
  },
  {
    id: 4,
    title: "Launch New Product Line",
    description: "Successfully launch MVP of new SaaS product in Q2",
    progress: 60,
    status: "goals_set",
    owner: "Alex Rivera",
    ownerAvatar: "AR",
    dueDate: "Apr 15, 2025",
    keyResults: [
      { title: "Ship MVP", description: "Deliver minimum viable product to beta users", weight: 45, rating: undefined },
      { title: "Onboard 10 beta customers", description: "Recruit and onboard 10 beta test customers", weight: 25, rating: undefined },
      { title: "Complete user testing", description: "Conduct 2 rounds of usability testing", weight: 30, rating: undefined },
    ],
  },
];

export const goalTabs = [
  { id: "my-goals", label: "My Goals", icon: "target" },
  { id: "team-goals", label: "Team Goals", icon: "users" },
  { id: "company-okrs", label: "Company OKRs", icon: "award" },
] as const;

export type GoalTabId = (typeof goalTabs)[number]["id"];

export const getStatusStyle = (status: GoalStatus): { bg: string; color: string; text: string } => {
  switch (status) {
    case "goals_pending":
      return { bg: "rgba(138, 138, 130, 0.12)", color: "#8A8A82", text: "Pending" };
    case "goals_set":
      return { bg: "rgba(255, 90, 31, 0.12)", color: "#FF5A1F", text: "In Progress" };
    case "rated":
      return { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Rated" };
    case "closed":
      return { bg: "rgba(14, 15, 12, 0.12)", color: "#0E0F0C", text: "Closed" };
  }
};

export const getProgressColor = (status: GoalStatus): string => {
  switch (status) {
    case "closed":
      return "#0E0F0C";
    case "rated":
      return "#22C55E";
    case "goals_set":
      return "#FF5A1F";
    case "goals_pending":
    default:
      return "#8A8A82";
  }
};
