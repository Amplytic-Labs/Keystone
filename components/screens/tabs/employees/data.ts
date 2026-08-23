export type EmployeeStatus = "active" | "on-leave" | "inactive";

export type Employee = {
  id: number;
  name: string;
  role: string;
  department: string;
  status: EmployeeStatus;
  initials: string;
  avatarColor: string;
};

export const EMPLOYEES: Employee[] = [
  {
    id: 1,
    name: "Sarah Kim",
    role: "Lead Engineer",
    department: "Engineering",
    status: "active",
    initials: "SK",
    avatarColor: "#FF5A1F",
  },
  {
    id: 2,
    name: "Marcus Chen",
    role: "Product Designer",
    department: "Design",
    status: "active",
    initials: "MC",
    avatarColor: "#FF5A1F",
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    role: "Marketing Manager",
    department: "Marketing",
    status: "on-leave",
    initials: "ER",
    avatarColor: "#8A8A82",
  },
  {
    id: 4,
    name: "James Wilson",
    role: "Sales Rep",
    department: "Sales",
    status: "active",
    initials: "JW",
    avatarColor: "#0E0F0C",
  },
  {
    id: 5,
    name: "Priya Patel",
    role: "HR Specialist",
    department: "HR",
    status: "active",
    initials: "PP",
    avatarColor: "#FF5A1F",
  },
  {
    id: 6,
    name: "David Kim",
    role: "Backend Dev",
    department: "Engineering",
    status: "active",
    initials: "DK",
    avatarColor: "#FF5A1F",
  },
  {
    id: 7,
    name: "Lisa Thompson",
    role: "UX Designer",
    department: "Design",
    status: "inactive",
    initials: "LT",
    avatarColor: "#8A8A82",
  },
  {
    id: 8,
    name: "Michael Brown",
    role: "Sales Director",
    department: "Sales",
    status: "active",
    initials: "MB",
    avatarColor: "#0E0F0C",
  },
];

export const DEPARTMENTS: string[] = [
  "All",
  "Engineering",
  "Design",
  "Marketing",
  "Sales",
  "HR",
];

export const getStatusColor = (status: EmployeeStatus): string => {
  switch (status) {
    case "active":
      return "#22C55E";
    case "on-leave":
      return "#FF5A1F";
    case "inactive":
      return "#8A8A82";
    default:
      return "#8A8A82";
  }
};
