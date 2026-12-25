import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../api/client";
import type { Collection } from "../types";
import SearchInput from "./SearchInput";
import { Button, Confirm, IconButton, Modal } from "./ui";

export type CollectionFilter = "all" | "none" | number;

export function FilterBar({
  query,
  onQuery,
  collections,
  filter,
  onFilter,
  onManage,
  placeholder,
}: {
  query: string;
  onQuery: (q: string) => void;
  collections: Collection[];
  filter: CollectionFilter;
  onFilter: (f: CollectionFilter) => void;
  onManage: () => void;
  placeholder: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <SearchInput value={query} onChange={onQuery} label={placeholder} />
      <select
        aria-label="Collection"
        value={filter}
        onChange={(e) => {
          const value = e.target.value;
          onFilter(value === "all" || value === "none" ? value : Number(value));
        }}
        className="field w-auto! max-w-48"
      >
        <option value="all">All collections</option>
        {collections.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        <option value="none">No collection</option>
      </select>
      <Button variant="secondary" onClick={onManage}>
        Collections
      </Button>
    </div>
  );
}

export function CollectionSelect({
  collections,
  value,
  onChange,
  ...rest
}: {
  collections: Collection[];
  value: number | null;
  onChange: (id: number | null) => void;
  id: string;
}) {
  return (
    <select
      {...rest}
      className="field"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
    >
      <option value="">No collection</option>
      {collections.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}

export function CollectionManager({
  collections,
  onChange,
  onDeleted,
  onClose,
}: {
  collections: Collection[];
  onChange: (collections: Collection[]) => void;
  onDeleted: (id: number) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<Collection | null>(null);
  const [removing, setRemoving] = useState<Collection | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    run(async () => {
      const res = await api.post<Collection>("/collections", { name });
      onChange([...collections, res.data]);
      setName("");
    });
  };

  const rename = (e: FormEvent) => {
    e.preventDefault();
    if (!editing?.name.trim()) return;
    run(async () => {
      const res = await api.put<Collection>(`/collections/${editing.id}`, { name: editing.name });
      onChange(collections.map((c) => (c.id === editing.id ? res.data : c)));
      setEditing(null);
    });
  };

  const move = (index: number, by: number) =>
    run(async () => {
      const next = [...collections];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      await api.put("/collections/reorder", { order: next.map((c) => c.id) });
      onChange(next);
    });

  const remove = () =>
    run(async () => {
      await api.delete(`/collections/${removing!.id}`);
      onChange(collections.filter((c) => c.id !== removing!.id));
      onDeleted(removing!.id);
      setRemoving(null);
    });

  if (removing) {
    return (
      <Confirm
        title={`Delete "${removing.name}"?`}
        body="Its links and notes stay. They just won't be grouped any more."
        action="Delete collection"
        busy={busy}
        onConfirm={remove}
        onClose={() => setRemoving(null)}
      />
    );
  }

  return (
    <Modal title="Collections" onClose={onClose}>
      <p className="-mt-3 mb-5 text-sm text-muted">
        Each collection becomes a section of your page, in this order. Empty ones aren't shown.
      </p>
      <ul className="flex flex-col divide-y divide-line">
        {collections.map((c, i) => (
          <li key={c.id} className="flex min-h-13 items-center gap-1 py-1">
            {editing?.id === c.id ? (
              <form onSubmit={rename} className="flex flex-1 items-center gap-1">
                <input
                  autoFocus
                  aria-label="Collection name"
                  maxLength={60}
                  className="field py-2!"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
                <IconButton type="submit" label="Save name" disabled={busy}>
                  <Check className="size-4.5" />
                </IconButton>
                <IconButton label="Cancel" onClick={() => setEditing(null)}>
                  <X className="size-4.5" />
                </IconButton>
              </form>
            ) : (
              <>
                <span className="min-w-0 flex-1 truncate font-medium">{c.name}</span>
                <IconButton
                  label={`Move ${c.name} up`}
                  disabled={busy || i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp className="size-4" />
                </IconButton>
                <IconButton
                  label={`Move ${c.name} down`}
                  disabled={busy || i === collections.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown className="size-4" />
                </IconButton>
                <IconButton label={`Rename ${c.name}`} onClick={() => setEditing(c)}>
                  <Pencil className="size-4" />
                </IconButton>
                <IconButton label={`Delete ${c.name}`} onClick={() => setRemoving(c)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          placeholder="New collection name"
          aria-label="New collection name"
          className="field"
        />
        <Button type="submit" disabled={busy || !name.trim()}>
          Add
        </Button>
      </form>
    </Modal>
  );
}
