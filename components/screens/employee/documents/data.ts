import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

type IconName = ComponentProps<typeof Feather>["name"];

export type DocumentItem = {
  id: number;
  iconName: IconName;
  iconBg: string;
  iconColor: string;
  title: string;
  meta: string;
  badge: string;
  badgeColor: string;
  badgeTextColor: string;
};

export type FilterTab = {
  id: string;
  label: string;
};

export type ActivityEntry = {
  id: number;
  text: string;
  time: string;
  type: "upload" | "update" | "sign";
};

export const FILTER_TABS: FilterTab[] = [
  { id: "all", label: "All" },
  { id: "policies", label: "Policies" },
  { id: "contracts", label: "Contracts" },
  { id: "certificates", label: "Certificates" },
  { id: "my-files", label: "My Files" },
];

export const DOCUMENTS: DocumentItem[] = [
  {
    id: 1,
    iconName: "file-text",
    iconBg: "#FEF2F2",
    iconColor: "#DC2626",
    title: "Employee Handbook v2.1",
    meta: "PDF · 2.4 MB · Updated Mar 1",
    badge: "Required",
    badgeColor: "#FFF7ED",
    badgeTextColor: "#FF5A1F",
  },
  {
    id: 2,
    iconName: "shield",
    iconBg: "#F5F3FF",
    iconColor: "#7C3AED",
    title: "NDA Template",
    meta: "PDF · 450 KB",
    badge: "Template",
    badgeColor: "#F0FDF4",
    badgeTextColor: "#16A34A",
  },
  {
    id: 3,
    iconName: "heart",
    iconBg: "#FDF2F8",
    iconColor: "#EC4899",
    title: "2026 Benefits Guide",
    meta: "PDF · 1.8 MB",
    badge: "Updated",
    badgeColor: "#EFF6FF",
    badgeTextColor: "#3B82F6",
  },
  {
    id: 4,
    iconName: "file-text",
    iconBg: "#ECFDF5",
    iconColor: "#059669",
    title: "Employment Contract - James W.",
    meta: "PDF · 890 KB",
    badge: "Signed",
    badgeColor: "#ECFDF5",
    badgeTextColor: "#059669",
  },
  {
    id: 5,
    iconName: "credit-card",
    iconBg: "#EFF6FF",
    iconColor: "#2563EB",
    title: "Passport_Scan_Wilson.pdf",
    meta: "PDF · 1.2 MB",
    badge: "Private",
    badgeColor: "#FAF5FF",
    badgeTextColor: "#9333EA",
  },
  {
    id: 6,
    iconName: "award",
    iconBg: "#FEFCE8",
    iconColor: "#CA8A04",
    title: "AWS Certification",
    meta: "PDF · 340 KB",
    badge: "Verified",
    badgeColor: "#FEFCE8",
    badgeTextColor: "#A16207",
  },
];

export const RECENT_ACTIVITIES: ActivityEntry[] = [
  { id: 1, text: "You uploaded Passport_Scan.pdf", time: "2h ago", type: "upload" },
  { id: 2, text: "HR updated Employee Handbook", time: "1d ago", type: "update" },
  { id: 3, text: "You signed NDA document", time: "3d ago", type: "sign" },
];

export const STORAGE_USAGE = {
  usedLabel: "4.2 GB / 10 GB",
  progressPercent: 42,
  breakdown: [
    { id: "pdf", label: "PDFs", value: "2.1GB" },
    { id: "docs", label: "Docs", value: "1.4GB" },
    { id: "images", label: "Images", value: "0.7GB" },
  ],
};
