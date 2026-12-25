import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import {
  CollectionManager,
  CollectionSelect,
  FilterBar,
  type CollectionFilter,
} from "../../components/ContentTools";
import PageHeader from "../../components/PageHeader";
import {
  Badge,
  Button,
  Confirm,
  Empty,
  Field,
  IconButton,
  LoadError,
  Modal,
  Skeleton,
  SwitchRow,
} from "../../components/ui";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { Collection, NoteItem } from "../../types";
import { shortDate } from "../../utils/format";

const sorted = (notes: NoteItem[]) =>
  [...notes].sort(
    (a, b) =>
      Number(b.is_pinned) - Number(a.is_pinned) ||
      (b.updated_at ?? "").localeCompare(a.updated_at ?? "") ||
      b.id - a.id,
  );

export default function Notes() {
  useTitle("Notes | Linktree");
  const notes = useLoad<NoteItem[]>("/notes");
  const collections = useLoad<Collection[]>("/collections");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const [editing, setEditing] = useState<NoteItem | "new" | null>(null);
  const [removing, setRemoving] = useState<NoteItem | null>(null);
  const [managing, setManaging] = useState(false);
  const [busy, setBusy] = useState(false);

  const q = query.trim().toLowerCase();
  const all = notes.data ?? [];
  const groups = collections.data ?? [];
  const shown = all.filter(
    (n) =>
      (filter === "all" || n.collection_id === (filter === "none" ? null : filter)) &&
      (!q || `${n.title} ${n.content}`.toLowerCase().includes(q)),
  );

  const replace = (note: NoteItem) =>
    notes.setData((list) => sorted([note, ...(list ?? []).filter((n) => n.id !== note.id)]));

  const update = async (note: NoteItem, patch: Partial<NoteItem>) => {
    try {
      replace((await api.put<NoteItem>(`/notes/${note.id}`, patch)).data);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await api.delete(`/notes/${removing.id}`);
      notes.setData((list) => list?.filter((n) => n.id !== removing.id) ?? null);
      setRemoving(null);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const addButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus className="size-4" /> Write a note
    </Button>
  );
  const error = notes.error || collections.error;

  return (
    <>
      <PageHeader title="Notes" actions={addButton}>
        Private until you choose to show them on your page.
      </PageHeader>
      <FilterBar
        query={query}
        onQuery={setQuery}
        collections={groups}
        filter={filter}
        onFilter={setFilter}
        onManage={() => setManaging(true)}
        placeholder="Search notes"
      />
      {error ? (
        <LoadError
          message={error}
          onRetry={() => {
            notes.reload();
            collections.reload();
          }}
        />
      ) : !notes.data ? (
        <Skeleton className="h-32" />
      ) : all.length === 0 ? (
        <Empty title="No notes yet" action={addButton}>
          Use notes for opening hours, instructions, a reading list, or drafts only you see.
        </Empty>
      ) : shown.length === 0 ? (
        <Empty title="No notes match">Try another search or collection.</Empty>
      ) : (
        <ul className="columns-1 gap-4 sm:columns-2 xl:columns-3">
          {shown.map((note) => {
            const collection = groups.find((c) => c.id === note.collection_id)?.name;
            return (
              <li key={note.id} className="card mb-4 break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setEditing(note)}
                  className="block w-full rounded-t-xl p-5 pb-3 text-left hover:bg-paper/60"
                >
                  <span className="block font-semibold wrap-anywhere">{note.title}</span>
                  <span className="mt-1.5 line-clamp-6 whitespace-pre-wrap text-sm leading-relaxed text-muted wrap-anywhere">
                    {note.content}
                  </span>
                </button>
                <div className="flex items-center gap-1.5 py-1.5 pl-5 pr-2">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                    {note.is_public && <Badge tone="good">On your page</Badge>}
                    {collection && <Badge>{collection}</Badge>}
                    {note.updated_at && (
                      <span className="text-xs text-muted">{shortDate(note.updated_at)}</span>
                    )}
                  </div>
                  <IconButton
                    label={note.is_pinned ? "Unpin" : "Pin to top"}
                    onClick={() => update(note, { is_pinned: !note.is_pinned })}
                    className={note.is_pinned ? "text-pine!" : ""}
                  >
                    {note.is_pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                  </IconButton>
                  <IconButton
                    label={note.is_public ? "Make private" : "Show on my page"}
                    onClick={() => update(note, { is_public: !note.is_public })}
                  >
                    {note.is_public ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </IconButton>
                  <IconButton label={`Delete ${note.title}`} onClick={() => setRemoving(note)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <NoteEditor
          note={editing === "new" ? null : editing}
          collections={groups}
          collectionId={typeof filter === "number" ? filter : null}
          onSaved={replace}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <Confirm
          title={`Delete "${removing.title}"?`}
          body="This can't be undone."
          action="Delete note"
          busy={busy}
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        />
      )}
      {managing && (
        <CollectionManager
          collections={groups}
          onChange={collections.setData}
          onDeleted={(id) => {
            if (filter === id) setFilter("all");
            notes.setData(
              (list) =>
                list?.map((n) => (n.collection_id === id ? { ...n, collection_id: null } : n)) ??
                null,
            );
          }}
          onClose={() => setManaging(false)}
        />
      )}
    </>
  );
}

function NoteEditor({
  note,
  collections,
  collectionId,
  onSaved,
  onClose,
}: {
  note: NoteItem | null;
  collections: Collection[];
  collectionId: number | null;
  onSaved: (note: NoteItem) => void;
  onClose: () => void;
}) {
  const initial = {
    title: note?.title ?? "",
    content: note?.content ?? "",
    is_public: note?.is_public ?? false,
    is_pinned: note?.is_pinned ?? false,
    collection_id: note ? note.collection_id : collectionId,
  };
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const dirty = form.title !== initial.title || form.content !== initial.content;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Give the note a title.");
    if (!form.content.trim()) return setError("Write something in the note.");
    setBusy(true);
    try {
      const res = note
        ? await api.put<NoteItem>(`/notes/${note.id}`, form)
        : await api.post<NoteItem>("/notes", form);
      onSaved(res.data);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  if (leaving) {
    return (
      <Confirm
        title="Discard your changes?"
        body="What you've written in this note hasn't been saved."
        action="Discard"
        onConfirm={onClose}
        onClose={() => setLeaving(false)}
      />
    );
  }

  return (
    <Modal
      wide
      title={note ? "Edit note" : "Write a note"}
      onClose={() => (dirty ? setLeaving(true) : onClose())}
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Title">
          {(props) => (
            <input
              {...props}
              autoFocus={!note}
              maxLength={120}
              className="field"
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          )}
        </Field>
        <Field label="Note" hint="Web addresses become links on your page.">
          {(props) => (
            <textarea
              {...props}
              rows={9}
              maxLength={10_000}
              className="field leading-relaxed"
              value={form.content}
              onChange={(e) => set({ content: e.target.value })}
            />
          )}
        </Field>
        {collections.length > 0 && (
          <Field label="Collection">
            {({ id }) => (
              <CollectionSelect
                id={id}
                collections={collections}
                value={form.collection_id}
                onChange={(collection_id) => set({ collection_id })}
              />
            )}
          </Field>
        )}
        <SwitchRow
          label="Show on my page"
          checked={form.is_public}
          onChange={(is_public) => set({ is_public })}
        />
        <SwitchRow
          label="Pin to top"
          checked={form.is_pinned}
          onChange={(is_pinned) => set({ is_pinned })}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => (dirty ? setLeaving(true) : onClose())}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            {note ? "Save changes" : "Add note"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
