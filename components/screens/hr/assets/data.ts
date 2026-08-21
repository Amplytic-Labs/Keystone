import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type AssetStatus = "in_stock" | "assigned" | "returned" | "disposed";

export type Assignee = {
  name: string;
  initials: string;
  department: string;
  active: boolean;
};

export type Asset = {
  id: string;
  name: string;
  category: "laptop" | "monitor" | "phone" | "tablet" | "other";
  emoji: string;
  status: AssetStatus;
  serialNumber: string;
  purchaseDate: string;
  purchaseValue: number;
  assignedDate: string | null;
  assignee: Assignee | null;
  notes: string;
};

export const ASSETS: Asset[] = [
  {
    id: "AST-001",
    name: 'MacBook Pro 14"',
    category: "laptop",
    emoji: "\u{1F4BB}",
    status: "assigned",
    serialNumber: "C02ZQ1K7MD6T",
    purchaseDate: "Jan 15, 2024",
    purchaseValue: 2499.0,
    assignedDate: "Mar 10, 2024",
    assignee: {
      name: "Marcus Chen",
      initials: "MC",
      department: "Engineering",
      active: true,
    },
    notes: "Excellent condition, minor scratch on bottom case",
  },
  {
    id: "AST-012",
    name: "Dell Monitor U2722Q",
    category: "monitor",
    emoji: "\u{1F5A5}\uFE0F",
    status: "assigned",
    serialNumber: "DL4K8X2M1P9Q",
    purchaseDate: "Aug 22, 2023",
    purchaseValue: 619.99,
    assignedDate: "Sep 5, 2023",
    assignee: {
      name: "Emily Rodriguez",
      initials: "ER",
      department: "Design",
      active: true,
    },
    notes: "4K display, includes USB-C hub",
  },
  {
    id: "AST-023",
    name: "iPhone 15 Pro",
    category: "phone",
    emoji: "\u{1F4F1}",
    status: "in_stock",
    serialNumber: "APL7N9R4T2W8",
    purchaseDate: "Feb 10, 2024",
    purchaseValue: 1199.0,
    assignedDate: null,
    assignee: null,
    notes: "New in box, 256GB Natural Titanium",
  },
  {
    id: "AST-038",
    name: "Keychron K2 Pro",
    category: "other",
    emoji: "\u{2328}\uFE0F",
    status: "assigned",
    serialNumber: "KC3P5H8B1V6",
    purchaseDate: "Nov 30, 2023",
    purchaseValue: 119.0,
    assignedDate: "Dec 15, 2023",
    assignee: {
      name: "James Wilson",
      initials: "JW",
      department: "Marketing",
      active: false,
    },
    notes: "Hot-swappable switches, white backlight",
  },
  {
    id: "AST-045",
    name: "LG 27UK850-W",
    category: "monitor",
    emoji: "\u{1F5A5}\uFE0F",
    status: "in_stock",
    serialNumber: "LG9M2K6P4R1T",
    purchaseDate: "Jun 18, 2023",
    purchaseValue: 549.99,
    assignedDate: null,
    assignee: null,
    notes: '27" 4K UHD, HDR10 support, slight stand wobble',
  },
  {
    id: "AST-052",
    name: 'iPad Pro 12.9"',
    category: "tablet",
    emoji: "\u{1F4F1}",
    status: "assigned",
    serialNumber: "APL5D8F3G7H2",
    purchaseDate: "Apr 5, 2024",
    purchaseValue: 1099.0,
    assignedDate: "Apr 20, 2024",
    assignee: {
      name: "Alex Lee",
      initials: "AL",
      department: "Product",
      active: true,
    },
    notes: "M2 chip, 256GB, Space Gray, with Apple Pencil 2",
  },
];

export const ASSET_STATS = [
  { value: "47", label: "Total Assets", emoji: "\u{1F4E6}", bg: "#EBE8E0", color: "#0E0F0C" },
  { value: "38", label: "Assigned", emoji: "\u{1F4BB}", bg: "#FF5A1F", color: "#FFFFFF" },
  { value: "9", label: "In Stock", emoji: "\u{1F4E6}", bg: "#EBE8E0", color: "#0E0F0C" },
] as const;

export const CATEGORIES = [
  { label: "All", emoji: "" },
  { label: "Laptops", emoji: "\u{1F4BB}" },
  { label: "Desktops", emoji: "\u{1F5A5}\uFE0F" },
  { label: "Monitors", emoji: "\u{1F5A5}\uFE0F" },
  { label: "Phones", emoji: "\u{1F4F1}" },
  { label: "Other", emoji: "\u{1F4E6}" },
];

export const FEATURED_ASSET = {
  title: 'MacBook Pro 16" - M3 Max',
  id: "AST-047",
  price: "$2,499",
  assignee: "Sarah Kim",
};

export const SOURCE_OPTIONS = [
  "Select source...",
  "Direct Application",
  "LinkedIn",
  "Employee Referral",
  "Recruiting Agency",
  "Job Board",
  "Other",
];
