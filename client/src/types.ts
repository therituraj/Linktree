import type { StoredTheme } from "./theme/theme";

export interface SocialLink {
  platform: string;
  url: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  socials: SocialLink[];
  theme: StoredTheme;
  is_published: boolean;
  role: "user" | "admin";
  created_at: string | null;
}

export interface Collection {
  id: number;
  name: string;
}

export interface LinkItem {
  id: number;
  title: string;
  url: string;
  description: string | null;
  is_public: boolean;
  is_featured: boolean;
  is_blocked: boolean;
  collection_id: number | null;
  starts_at: string | null;
  ends_at: string | null;
  clicks: number;
}

export interface NoteItem {
  id: number;
  title: string;
  content: string;
  is_public: boolean;
  is_pinned: boolean;
  collection_id: number | null;
  updated_at: string | null;
}

export type PublicLink = Pick<
  LinkItem,
  "id" | "title" | "url" | "description" | "is_featured" | "collection_id"
>;
export type PublicNote = Pick<
  NoteItem,
  "id" | "title" | "content" | "is_pinned" | "collection_id"
>;

export interface PageData {
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  socials: SocialLink[];
  collections: Collection[];
  links: PublicLink[];
  notes: PublicNote[];
}

export interface PublicProfile extends PageData {
  theme: StoredTheme;
  is_owner: boolean;
  is_published: boolean;
}

export interface Totals {
  views: number;
  clicks: number;
  visitors: number;
  click_rate: number;
}

export interface AnalyticsData {
  days: number;
  totals: Totals;
  previous: Totals;
  series: { date: string; views: number; clicks: number }[];
  top_links: { id: number; title: string; url: string; clicks: number }[];
  sources: { label: string; value: number }[];
  devices: { label: string; value: number }[];
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdminUser {
  id: number;
  username: string;
  display_name: string | null;
  email: string;
  avatar_url: string | null;
  role: "user" | "admin";
  is_suspended: boolean;
  is_published: boolean;
  created_at: string | null;
  last_login_at: string | null;
  links: number;
  notes: number;
  views: number;
}
