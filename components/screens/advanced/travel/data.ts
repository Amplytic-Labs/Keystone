export type TripStatus = "Confirmed" | "Pending Approval" | "Completed" | "Cancelled";

export type TripBookings = {
  flight: boolean;
  hotel: boolean;
  car: boolean;
};

export type Trip = {
  id: number;
  title: string;
  destination: string;
  country: string;
  flag: string;
  purpose: string;
  startDate: string;
  endDate: string;
  year: string;
  status: TripStatus;
  statusColor: string;
  cost: string;
  bookings: TripBookings;
};

export const tripData: Trip[] = [
  {
    id: 1,
    title: "SF Client Presentation",
    destination: "San Francisco",
    country: "US",
    flag: "🇺🇸",
    purpose: "Client Meeting",
    startDate: "Mar 15",
    endDate: "Mar 18",
    year: "2025",
    status: "Confirmed",
    statusColor: "#0E0F0C",
    cost: "$2,800",
    bookings: { flight: true, hotel: true, car: true },
  },
  {
    id: 2,
    title: "Tech Conference 2025",
    destination: "Austin",
    country: "US",
    flag: "🇺🇸",
    purpose: "Conference",
    startDate: "Mar 22",
    endDate: "Mar 24",
    year: "2025",
    status: "Pending Approval",
    statusColor: "#FF5A1F",
    cost: "$1,500",
    bookings: { flight: true, hotel: true, car: false },
  },
  {
    id: 3,
    title: "Team Offsite Q1",
    destination: "Miami",
    country: "US",
    flag: "🇺🇸",
    purpose: "Team Offsite",
    startDate: "Feb 28",
    endDate: "Mar 1",
    year: "2025",
    status: "Completed",
    statusColor: "#8A8A82",
    cost: "$8,200",
    bookings: { flight: true, hotel: true, car: true },
  },
  {
    id: 4,
    title: "Training Workshop",
    destination: "New York",
    country: "US",
    flag: "🇺🇸",
    purpose: "Training",
    startDate: "Apr 5",
    endDate: "Apr 7",
    year: "2025",
    status: "Confirmed",
    statusColor: "#0E0F0C",
    cost: "$1,200",
    bookings: { flight: true, hotel: false, car: false },
  },
  {
    id: 5,
    title: "Partner Meeting",
    destination: "Chicago",
    country: "US",
    flag: "🇺🇸",
    purpose: "Client Meeting",
    startDate: "Apr 12",
    endDate: "Apr 13",
    year: "2025",
    status: "Pending Approval",
    statusColor: "#FF5A1F",
    cost: "$950",
    bookings: { flight: true, hotel: true, car: false },
  },
  {
    id: 6,
    title: "Industry Summit",
    destination: "Seattle",
    country: "US",
    flag: "🇺🇸",
    purpose: "Conference",
    startDate: "Apr 20",
    endDate: "Apr 22",
    year: "2025",
    status: "Cancelled",
    statusColor: "#DC2626",
    cost: "$1,800",
    bookings: { flight: false, hotel: false, car: false },
  },
];

export const travelTabs = [
  { id: "upcoming", label: "Upcoming", count: null },
  { id: "past", label: "Past", count: null },
  { id: "approve", label: "To Approve", count: 3 },
] as const;

export type TravelTabId = (typeof travelTabs)[number]["id"];

export const filterTripsByTab = (trips: Trip[], tab: TravelTabId): Trip[] => {
  if (tab === "upcoming") {
    return trips.filter((t) => ["Confirmed", "Pending Approval"].includes(t.status));
  }
  if (tab === "past") {
    return trips.filter((t) => ["Completed", "Cancelled"].includes(t.status));
  }
  if (tab === "approve") {
    return trips.filter((t) => t.status === "Pending Approval");
  }
  return trips;
};

export const getTripStatusBg = (status: TripStatus): string => {
  if (status === "Confirmed") return "rgba(14, 15, 12, 0.1)";
  if (status === "Pending Approval") return "rgba(255, 90, 31, 0.1)";
  if (status === "Completed") return "rgba(138, 138, 130, 0.1)";
  return "rgba(220, 38, 38, 0.1)";
};
