import type { Announcement, Category } from "./types";

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    type: "company",
    title: "Q1 Company All-Hands Meeting",
    excerpt:
      "Join us for our quarterly all-hands where we will discuss Q1 achievements and Q2 roadmap.",
    author: "Executive Team",
    date: "2 hours ago",
    readTime: "3 min",
    likes: 45,
    comments: 12,
    bookmarked: true,
    isPinned: true,
  },
  {
    id: 2,
    type: "hr",
    title: "Updated Remote Work Policy",
    excerpt:
      "We are excited to announce our new flexible work policy effective March 1st.",
    author: "HR Department",
    date: "Yesterday",
    readTime: "5 min",
    likes: 89,
    comments: 34,
    bookmarked: false,
    isPinned: false,
  },
  {
    id: 3,
    type: "celebration",
    title: "Welcome New Team Members!",
    excerpt:
      "Please join us in welcoming Sarah Chen (Engineering), Marcus Johnson (Design), and Emily Rodriguez (Marketing) to the team!",
    author: "People Ops",
    date: "2 days ago",
    readTime: "2 min",
    likes: 67,
    comments: 23,
    bookmarked: false,
    isPinned: false,
  },
];

export const CATEGORIES: Category[] = [
  { id: "all", label: "All" },
  { id: "company", label: "Company", count: 12 },
  { id: "hr", label: "HR", count: 8 },
  { id: "celebration", label: "Celebration", count: 3 },
  { id: "benefits", label: "Benefits", count: 4 },
];

export const FEATURED_ANNOUNCEMENT: Announcement = ANNOUNCEMENTS[0];
export const LIST_ANNOUNCEMENTS: Announcement[] = ANNOUNCEMENTS.slice(1);
