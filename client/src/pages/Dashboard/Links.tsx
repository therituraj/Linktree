import { useEffect, useState } from "react";
import api from "../../api/AxiosInstance";
import DashboardLayout from "../../Layouts/DashboardLayout";
import { Plus, Trash2, Pencil, Check, X, Loader2, Link2 } from "lucide-react";

interface LinkItem {
  id: number | string;
  title: string;
  url: string;
  is_public: boolean;
}

type LinkForm = Pick<LinkItem, "title" | "url" | "is_public">;

const emptyForm: LinkForm = { title: "", url: "", is_public: true };

const Links = () => {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<LinkForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editForm, setEditForm] = useState<LinkForm>(emptyForm);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await api.get("/links");
      setLinks(res.data ?? []);
    } catch {
      setError("Couldn't load your links.");
    } finally {
      setLoading(false);
    }
  };

  const createLink = async () => {
    if (!form.title.trim() || !form.url.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/links", form);
      setLinks((prev) => [...prev, res.data]);
      setForm(emptyForm);
      setShowForm(false);
    } catch {
      setError("Couldn't create that link.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (link: LinkItem) => {
    setEditingId(link.id);
    setEditForm({ title: link.title, url: link.url, is_public: link.is_public });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(emptyForm);
  };

  const saveEdit = async (id: string | number) => {
    try {
      const res = await api.put(`/links/${id}`, editForm);
      setLinks((prev) => prev.map((l) => (l.id === id ? res.data : l)));
      cancelEdit();
    } catch {
      setError("Couldn't save that change.");
    }
  };

  const toggleActive = async (link: LinkItem) => {
    const updated = { ...link, is_public: !link.is_public };
    setLinks((prev) => prev.map((l) => (l.id === link.id ? updated : l)));
    try {
      await api.put(`/links/${link.id}`, { is_public: updated.is_public });
    } catch {
      setLinks((prev) => prev.map((l) => (l.id === link.id ? link : l)));
      setError("Couldn't update visibility.");
    }
  };

  const removeLink = async (id: string | number) => {
    const prev = links;
    setLinks((p) => p.filter((l) => l.id !== id));
    try {
      await api.delete(`/links/${id}`);
    } catch {
      setLinks(prev);
      setError("Couldn't delete that link.");
    }
  };

  return (
    <DashboardLayout title="Your links" subtitle={`${links.length} link${links.length === 1 ? "" : "s"}`}>
      <div className="max-w-2xl">
        {!showForm ? (
          <button onClick={() => setShowForm(true)} className="btn-primary w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add a link
          </button>
        ) : (
          <div className="glass rounded-2xl p-5">
            <p className="eyebrow mb-4">new link</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                autoFocus
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Link title"
                className="flex-1 rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 text-sm text-mist outline-none focus:border-white/25"
              />
              <input
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 font-mono text-sm text-mist outline-none focus:border-white/25"
              />
            </div>
            <label className="mt-3 flex items-center gap-2 text-xs text-mist-dim">
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(e) => setForm((f) => ({ ...f, is_public: e.target.checked }))}
                className="h-3.5 w-3.5 accent-pink"
              />
              Make public immediately
            </label>
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={createLink}
                disabled={submitting}
                className="btn-primary py-2! text-xs! disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                Save link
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
              <Loader2 className="h-4 w-4 animate-spin" /> Loading links...
            </div>
          )}

          {!loading && links.length === 0 && (
            <div className="glass rounded-2xl p-10 text-center">
              <Link2 className="mx-auto h-6 w-6 text-mist-dim" />
              <p className="mt-3 text-sm text-mist-dim">No links yet. Add your first one above.</p>
            </div>
          )}

          {links.map((link) =>
            editingId === link.id ? (
              <div key={link.id} className="glass rounded-2xl p-4">
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                    className="flex-1 rounded-xl border border-white/10 bg-white/3 px-3 py-2 text-sm text-mist outline-none focus:border-white/25"
                  />
                  <input
                    value={editForm.url}
                    onChange={(e) => setEditForm((f) => ({ ...f, url: e.target.value }))}
                    className="flex-1 rounded-xl border border-white/10 bg-white/3 px-3 py-2 font-mono text-sm text-mist outline-none focus:border-white/25"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={() => saveEdit(link.id)} className="btn-primary py-1.5! px-3! text-xs!">
                    <Check className="h-3.5 w-3.5" /> Save
                  </button>
                  <button onClick={cancelEdit} className="btn-ghost py-1.5! px-3! text-xs!">
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={link.id}
                className={`glass flex items-center gap-3 rounded-2xl p-4 transition-opacity ${
                  link.is_public ? "" : "opacity-50"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet to-pink">
                  <Link2 className="h-4 w-4 text-void" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-mist">{link.title}</p>
                  <p className="truncate font-mono text-xs text-mist-dim">{link.url}</p>
                </div>

                <button
                  onClick={() => toggleActive(link)}
                  aria-label={link.is_public ? "Make private" : "Make public"}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    link.is_public ? "bg-spectrum-linear" : "bg-white/10"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-void transition-transform ${
                      link.is_public ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>

                <button
                  onClick={() => startEdit(link)}
                  aria-label="Edit link"
                  className="shrink-0 text-mist-dim transition-colors hover:text-mist"
                >
                  <Pencil className="h-4 w-4" />
                </button>

                <button
                  onClick={() => removeLink(link.id)}
                  aria-label="Delete link"
                  className="shrink-0 text-mist-dim transition-colors hover:text-pink"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Links;