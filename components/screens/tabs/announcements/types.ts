export type AnnouncementType = "company" | "hr" | "celebration" | "benefits";

export type Announcement = {
  id: number;
  type: AnnouncementType;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  readTime: string;
  likes: number;
  comments: number;
  bookmarked: boolean;
  isPinned: boolean;
};

export type Category = {
  id: string;
  label: string;
  count?: number;
};
