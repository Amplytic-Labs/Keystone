export type ShiftType = "Morning" | "Afternoon" | "Night";

export type Shift = {
  id: number;
  timeStart: string;
  timeEnd: string;
  type: ShiftType;
  employeeName: string;
  employeeInitials: string;
  department: string;
  location?: string;
};

export type DaySchedule = {
  date: number;
  dayName: string;
  isToday: boolean;
  hasShifts: boolean;
};

export const weekDays: DaySchedule[] = [
  { date: 17, dayName: "Mon", isToday: false, hasShifts: true },
  { date: 18, dayName: "Tue", isToday: false, hasShifts: true },
  { date: 19, dayName: "Wed", isToday: true, hasShifts: true },
  { date: 20, dayName: "Thu", isToday: false, hasShifts: true },
  { date: 21, dayName: "Fri", isToday: false, hasShifts: false },
  { date: 22, dayName: "Sat", isToday: false, hasShifts: false },
  { date: 23, dayName: "Sun", isToday: false, hasShifts: false },
];

export const shiftsData: Shift[] = [
  {
    id: 1,
    timeStart: "06:00",
    timeEnd: "14:00",
    type: "Morning",
    employeeName: "Sarah Kim",
    employeeInitials: "SK",
    department: "Engineering",
    location: "Building A",
  },
  {
    id: 2,
    timeStart: "06:00",
    timeEnd: "14:00",
    type: "Morning",
    employeeName: "Mike Chen",
    employeeInitials: "MC",
    department: "Design",
  },
  {
    id: 3,
    timeStart: "14:00",
    timeEnd: "22:00",
    type: "Afternoon",
    employeeName: "Emma Wilson",
    employeeInitials: "EW",
    department: "Marketing",
    location: "Building B",
  },
  {
    id: 4,
    timeStart: "14:00",
    timeEnd: "22:00",
    type: "Afternoon",
    employeeName: "James Lee",
    employeeInitials: "JL",
    department: "Sales",
  },
  {
    id: 5,
    timeStart: "22:00",
    timeEnd: "06:00",
    type: "Night",
    employeeName: "Lisa Park",
    employeeInitials: "LP",
    department: "Operations",
    location: "Warehouse",
  },
];

export type ShiftLegendItem = {
  type: string;
  label: string;
  color: string;
  textColor: string;
};

export const shiftLegend: ShiftLegendItem[] = [
  { type: "Morning", label: "6AM-2PM", color: "#FF5A1F", textColor: "#0E0F0C" },
  { type: "Afternoon", label: "2PM-10PM", color: "#FFE4B5", textColor: "#0E0F0C" },
  { type: "Night", label: "10PM-6AM", color: "#E8D5FF", textColor: "#0E0F0C" },
  { type: "Off", label: "Day Off", color: "#EBE8E0", textColor: "#8A8A82" },
];

export const getShiftColor = (type: ShiftType): string => {
  switch (type) {
    case "Morning":
      return "#FF5A1F";
    case "Afternoon":
      return "#FFE4B5";
    case "Night":
      return "#E8D5FF";
    default:
      return "#EBE8E0";
  }
};

export const getAvatarColor = (initials: string): string => {
  if (initials === "SK") return "#FF5A1F";
  if (initials === "MC") return "#22C55E";
  if (initials === "EW") return "#8B5CF6";
  if (initials === "JL") return "#3B82F6";
  if (initials === "LP") return "#EC4899";
  return "#EBE8E0";
};

export const getAvatarTextColor = (initials: string): string => {
  if (initials === "SK" || initials === "MC") return "#FFFFFF";
  return "#0E0F0C";
};
