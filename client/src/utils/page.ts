import type { Collection, LinkItem, NoteItem, PageData, User } from "../types";

export type LinkState = "live" | "private" | "blocked" | "scheduled" | "ended";

/** Mirrors visible_links() on the server. */
export function linkState(link: LinkItem, now = Date.now()): LinkState {
  if (link.is_blocked) return "blocked";
  if (!link.is_public) return "private";
  if (link.starts_at && Date.parse(link.starts_at) > now) return "scheduled";
  if (link.ends_at && Date.parse(link.ends_at) <= now) return "ended";
  return "live";
}

/** The page as visitors would see it, from the owner's own data. */
export function buildPage(
  user: User,
  links: LinkItem[],
  notes: NoteItem[],
  collections: Collection[],
): PageData {
  return {
    username: user.username,
    display_name: user.display_name,
    bio: user.bio,
    avatar_url: user.avatar_url,
    socials: user.socials,
    collections,
    links: links.filter((l) => linkState(l) === "live"),
    notes: notes.filter((n) => n.is_public),
  };
}

/** Stands in for content in previews of an empty page. */
export function withSamples(page: PageData): PageData {
  if (page.links.length || page.notes.length) return page;
  const sample = { description: null, collection_id: null };
  return {
    ...page,
    links: [
      { ...sample, id: -1, title: "A featured link", url: "https://example.com", is_featured: true },
      { ...sample, id: -2, title: "Another link", url: "https://example.com", is_featured: false },
    ],
    notes: [
      { id: -3, title: "A public note", content: "Notes you publish look like this.", is_pinned: false, collection_id: null },
    ],
  };
}
