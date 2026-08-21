export type OrgPerson = {
  name: string;
  title: string;
  initials: string;
  teamSize?: number;
  bgColor: string;
};

export type OrgDepartment = {
  id: string;
  name: string;
  head: OrgPerson;
  members: OrgPerson[];
};

export type OrgData = {
  ceo: OrgPerson;
  departments: OrgDepartment[];
};

export const orgData: OrgData = {
  ceo: {
    name: "Sarah Johnson",
    title: "CEO",
    initials: "SJ",
    teamSize: 64,
    bgColor: "#0E0F0C",
  },
  departments: [
    {
      id: "eng",
      name: "Engineering",
      head: {
        name: "Mike Chen",
        title: "VP Engineering",
        initials: "MC",
        teamSize: 24,
        bgColor: "#FF5A1F",
      },
      members: [
        { name: "Lisa Wang", title: "Senior Dev", initials: "LW", bgColor: "#EBE8E0" },
        { name: "Tom Brown", title: "Tech Lead", initials: "TB", bgColor: "#EBE8E0" },
        { name: "Amy Lee", title: "Developer", initials: "AL", bgColor: "#EBE8E0" },
      ],
    },
    {
      id: "hr",
      name: "HR",
      head: {
        name: "Alex Rivera",
        title: "HR Director",
        initials: "AR",
        teamSize: 12,
        bgColor: "#FF5A1F",
      },
      members: [
        { name: "Jane Smith", title: "Recruiter", initials: "JS", bgColor: "#EBE8E0" },
        { name: "Mark Davis", title: "HR Specialist", initials: "MD", bgColor: "#EBE8E0" },
      ],
    },
    {
      id: "finance",
      name: "Finance",
      head: {
        name: "Emily Park",
        title: "CFO",
        initials: "EP",
        teamSize: 10,
        bgColor: "#8A8A82",
      },
      members: [
        { name: "Chris Taylor", title: "Accountant", initials: "CT", bgColor: "#EBE8E0" },
        { name: "Nina Patel", title: "Analyst", initials: "NP", bgColor: "#EBE8E0" },
        { name: "Ryan Kim", title: "Finance Lead", initials: "RK", bgColor: "#EBE8E0" },
      ],
    },
    {
      id: "marketing",
      name: "Marketing",
      head: {
        name: "David Kim",
        title: "CMO",
        initials: "DK",
        teamSize: 18,
        bgColor: "#5B9EFF",
      },
      members: [
        { name: "Sophie Chen", title: "Designer", initials: "SC", bgColor: "#EBE8E0" },
        { name: "Jake Wilson", title: "Content Lead", initials: "JW", bgColor: "#EBE8E0" },
      ],
    },
  ],
};

export type OrgStat = {
  label: string;
  value: string;
  icon: string;
};

export const statsData: OrgStat[] = [
  { label: "Total Depts", value: "8", icon: "🏢" },
  { label: "Total Managers", value: "12", icon: "👔" },
  { label: "Avg Team Size", value: "8", icon: "👥" },
  { label: "Open Positions", value: "5", icon: "✨" },
];
