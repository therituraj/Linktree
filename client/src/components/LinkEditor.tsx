import { useState, type FormEvent } from "react";
import api, { errorMessage } from "../api/client";
import type { Collection, LinkItem } from "../types";
import { fromLocalInput, toLocalInput } from "../utils/format";
import { CollectionSelect } from "./ContentTools";
import { Button, Field, Modal, SwitchRow } from "./ui";

export default function LinkEditor({
  link,
  collections,
  collectionId = null,
  onSaved,
  onClose,
}: {
  link: LinkItem | null;
  collections: Collection[];
  collectionId?: number | null;
  onSaved: (link: LinkItem) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: link?.title ?? "",
    url: link?.url ?? "",
    description: link?.description ?? "",
    is_public: link?.is_public ?? true,
    is_featured: link?.is_featured ?? false,
    collection_id: link ? link.collection_id : collectionId,
    starts_at: toLocalInput(link?.starts_at ?? null),
    ends_at: toLocalInput(link?.ends_at ?? null),
  });
  const [scheduled, setScheduled] = useState(Boolean(link?.starts_at || link?.ends_at));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.url.trim()) return setError("Enter the address to link to.");
    if (!form.title.trim()) return setError("Give the link a title.");
    setBusy(true);
    setError("");
    const body = {
      ...form,
      starts_at: scheduled ? fromLocalInput(form.starts_at) : null,
      ends_at: scheduled ? fromLocalInput(form.ends_at) : null,
    };
    try {
      const res = link
        ? await api.put<LinkItem>(`/links/${link.id}`, body)
        : await api.post<LinkItem>("/links", body);
      onSaved(res.data);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Modal title={link ? "Edit link" : "Add a link"} onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Address">
          {(props) => (
            <input
              {...props}
              autoFocus={!link}
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="example.com/page"
              className="field"
              value={form.url}
              onChange={(e) => set({ url: e.target.value })}
            />
          )}
        </Field>
        <Field label="Title">
          {(props) => (
            <input
              {...props}
              maxLength={120}
              className="field"
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          )}
        </Field>
        <Field label="Description (optional)">
          {(props) => (
            <input
              {...props}
              maxLength={200}
              className="field"
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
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
          label="Feature this link"
          hint="Shown larger, at the top of the page."
          checked={form.is_featured}
          onChange={(is_featured) => set({ is_featured })}
        />
        <SwitchRow
          label="Schedule"
          hint="Show it only between certain dates."
          checked={scheduled}
          onChange={setScheduled}
        />
        {scheduled && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Appears" hint="Leave empty to show now.">
              {(props) => (
                <input
                  {...props}
                  type="datetime-local"
                  className="field"
                  value={form.starts_at}
                  onChange={(e) => set({ starts_at: e.target.value })}
                />
              )}
            </Field>
            <Field label="Disappears" hint="Leave empty to keep it.">
              {(props) => (
                <input
                  {...props}
                  type="datetime-local"
                  className="field"
                  value={form.ends_at}
                  onChange={(e) => set({ ends_at: e.target.value })}
                />
              )}
            </Field>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            {link ? "Save changes" : "Add link"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
