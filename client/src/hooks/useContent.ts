import type { Collection, LinkItem, NoteItem } from "../types";
import { useLoad } from "./useLoad";

/** Everything that makes up the signed-in user's page. */
export function useContent() {
  const links = useLoad<LinkItem[]>("/links");
  const notes = useLoad<NoteItem[]>("/notes");
  const collections = useLoad<Collection[]>("/collections");
  const all = [links, notes, collections];
  return {
    links: links.data ?? [],
    setLinks: links.setData,
    notes: notes.data ?? [],
    setNotes: notes.setData,
    collections: collections.data ?? [],
    setCollections: collections.setData,
    ready: all.every((x) => x.data),
    error: all.find((x) => x.error)?.error ?? "",
    reload: () => all.forEach((x) => x.reload()),
  };
}
