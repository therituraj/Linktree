import { useEffect, useState } from "react";
import api from "../../api/AxiosInstance";
import DashboardLayout from "../../Layouts/DashboardLayout";
import { Plus, Trash2, Pencil, Check, X, Loader2, StickyNote } from "lucide-react";

interface NoteItem {
  id: number | string;
  title: string;
  content: string;
  is_public: boolean;
}

type NoteForm = Pick<NoteItem, "title" | "content" | "is_public">;

const emptyForm: NoteForm = { title: "", content: "", is_public: true };

const Notes = () => {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NoteForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editForm, setEditForm] = useState<NoteForm>(emptyForm);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notes");
      setNotes(res.data ?? []);
    } catch {
      setError("Couldn't load your notes.");
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    if (!form.title.trim() || !form.content.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/notes", form);
      setNotes((prev) => [res.data, ...prev]);
      setForm(emptyForm);
      setShowForm(false);
    } catch {
      setError("Couldn't create that note.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (note: NoteItem) => {
    setEditingId(note.id);
    setEditForm({ title: note.title, content: note.content, is_public: note.is_public });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(emptyForm);
  };

  const saveEdit = async (id: string | number) => {
    try {
      const res = await api.put(`/notes/${id}`, editForm);
      setNotes((prev) => prev.map((n) => (n.id === id ? res.data : n)));
      cancelEdit();
    } catch {
      setError("Couldn't save that change.");
    }
  };

  const toggleVisibility = async (note: NoteItem) => {
    const updated = { ...note, is_public: !note.is_public };
    setNotes((prev) => prev.map((n) => (n.id === note.id ? updated : n)));
    try {
      await api.put(`/notes/${note.id}`, { is_public: updated.is_public });
    } catch {
      setNotes((prev) => prev.map((n) => (n.id === note.id ? note : n)));
      setError("Couldn't update visibility.");
    }
  };

  const removeNote = async (id: string | number) => {
    const prev = notes;
    setNotes((p) => p.filter((n) => n.id !== id));
    try {
      await api.delete(`/notes/${id}`);
    } catch {
      setNotes(prev);
      setError("Couldn't delete that note.");
    }
  };

  return (
    <DashboardLayout title="Your notes" subtitle={`${notes.length} note${notes.length === 1 ? "" : "s"}`}>
      <div className="max-w-2xl">
        {!showForm ? (
          <button onClick={() => setShowForm(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add a note
          </button>
        ) : (
          <div className="glass rounded-2xl p-5">
            <p className="eyebrow mb-4">new note</p>
            <div className="flex flex-col gap-3">
              <input
                autoFocus
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Note title"
                className="rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 text-sm text-mist outline-none focus:border-white/25"
              />
              <textarea
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder="Write something..."
                rows={4}
                className="resize-none rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 text-sm text-mist outline-none focus:border-white/25"
              />
            </div>
            <label className="mt-3 flex items-center gap-2 text-xs text-mist-dim">
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(e) => setForm((f) => ({ ...f, is_public: e.target.checked }))}
                className="h-3.5 w-3.5 accent-pink"
              />
              Show on my public page
            </label>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={createNote}
                disabled={submitting}
                className="btn-primary py-2! text-xs! disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                Save note
              </button>
              <button
                onClick={() => {
                  setShowForm(false);
                  setForm(emptyForm);
                }}
                className="btn-ghost py-2! text-xs!"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && <p className="mt-3 text-xs text-pink">{error}</p>}

        <div className="mt-6 flex flex-col gap-3">
          {loading && (
            <div className="flex items-center gap-2 text-sm text-mist-dim">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading notes...
            </div>
          )}

          {!loading && notes.length === 0 && (
            <div className="glass rounded-2xl p-10 text-center">
              <StickyNote className="mx-auto h-6 w-6 text-mist-dim" />
              <p className="mt-3 text-sm text-mist-dim">No notes yet. Add your first one above.</p>
            </div>
          )}

          {notes.map((note) =>
            editingId === note.id ? (
              <div key={note.id} className="glass rounded-2xl p-4">
                <div className="flex flex-col gap-2.5">
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                    className="rounded-xl border border-white/10 bg-white/3 px-3 py-2 text-sm text-mist outline-none focus:border-white/25"
                  />
                  <textarea
                    value={editForm.content}
                    onChange={(e) => setEditForm((f) => ({ ...f, content: e.target.value }))}
                    rows={4}
                    className="resize-none rounded-xl border border-white/10 bg-white/3 px-3 py-2 text-sm text-mist outline-none focus:border-white/25"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => saveEdit(note.id)} className="btn-primary py-1.5! px-3! text-xs!">
                    <Check className="h-3.5 w-3.5" /> Save
                  </button>
                  <button onClick={cancelEdit} className="btn-ghost py-1.5! px-3! text-xs!">
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={note.id}
                className={`glass rounded-2xl p-4 transition-opacity ${note.is_public ? "" : "opacity-50"}`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-amber to-cyan">
                    <StickyNote className="h-4 w-4 text-void" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-mist">{note.title}</p>
                    <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-xs leading-5 text-mist-dim">
                      {note.content}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleVisibility(note)}
                    aria-label={note.is_public ? "Make private" : "Make public"}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      note.is_public ? "bg-spectrum-linear" : "bg-white/10"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-void transition-transform ${
                        note.is_public ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </button>

                  <button
                    onClick={() => startEdit(note)}
                    aria-label="Edit note"
                    className="shrink-0 text-mist-dim transition-colors hover:text-mist"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => removeNote(note.id)}
                    aria-label="Delete note"
                    className="shrink-0 text-mist-dim transition-colors hover:text-pink"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Notes;