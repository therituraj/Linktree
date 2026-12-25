import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import {
  CollectionManager,
  FilterBar,
  type CollectionFilter,
} from "../../components/ContentTools";
import LinkEditor from "../../components/LinkEditor";
import LinkIcon from "../../components/LinkIcon";
import PageHeader from "../../components/PageHeader";
import PagePreview from "../../components/PagePreview";
import {
  Badge,
  Button,
  Confirm,
  Empty,
  IconButton,
  LoadError,
  Skeleton,
  Switch,
} from "../../components/ui";
import { useUser } from "../../context/auth";
import { useContent } from "../../hooks/useContent";
import { useTitle } from "../../hooks/useTitle";
import { resolveTheme } from "../../theme/theme";
import type { LinkItem } from "../../types";
import { dateTime, plural, prettyUrl } from "../../utils/format";
import { buildPage, linkState } from "../../utils/page";

export default function Links() {
  useTitle("Links | Linktree");
  const user = useUser();
  const { links, setLinks, notes, collections, setCollections, ready, error, reload } =
    useContent();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const [editing, setEditing] = useState<LinkItem | "new" | null>(null);
  const [removing, setRemoving] = useState<LinkItem | null>(null);
  const [managing, setManaging] = useState(false);
  const [busy, setBusy] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const q = query.trim().toLowerCase();
  const shown = links.filter(
    (l) =>
      (filter === "all" || l.collection_id === (filter === "none" ? null : filter)) &&
      (!q || `${l.title} ${l.url} ${l.description ?? ""}`.toLowerCase().includes(q)),
  );

  const replace = (link: LinkItem) =>
    setLinks((all) =>
      all?.some((l) => l.id === link.id)
        ? all.map((l) => (l.id === link.id ? link : l))
        : [...(all ?? []), link],
    );

  const toggle = async (link: LinkItem) => {
    replace({ ...link, is_public: !link.is_public });
    try {
      replace((await api.put<LinkItem>(`/links/${link.id}`, { is_public: !link.is_public })).data);
    } catch (e) {
      replace(link);
      toast.error(errorMessage(e));
    }
  };

  const drop = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const before = links;
    const next = arrayMove(
      links,
      links.findIndex((l) => l.id === active.id),
      links.findIndex((l) => l.id === over.id),
    );
    setLinks(next);
    try {
      await api.put("/links/reorder", { order: next.map((l) => l.id) });
    } catch (e) {
      setLinks(before);
      toast.error(errorMessage(e));
    }
  };

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await api.delete(`/links/${removing.id}`);
      setLinks((all) => all?.filter((l) => l.id !== removing.id) ?? null);
      setRemoving(null);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const addButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus className="size-4" /> Add link
    </Button>
  );

  return (
    <>
      <PageHeader title="Links" actions={addButton}>
        Drag to reorder. Your page follows the same order.
      </PageHeader>
      <div className="grid gap-10 xl:grid-cols-[1fr_19rem]">
        <div className="min-w-0">
          <FilterBar
            query={query}
            onQuery={setQuery}
            collections={collections}
            filter={filter}
            onFilter={setFilter}
            onManage={() => setManaging(true)}
            placeholder="Search links"
          />
          {error ? (
            <LoadError message={error} onRetry={reload} />
          ) : !ready ? (
            <Skeleton rows={4} />
          ) : links.length === 0 ? (
            <Empty title="No links yet" action={addButton}>
              Add your website, a shop, a playlist, or anything else with an address.
            </Empty>
          ) : shown.length === 0 ? (
            <Empty title="No links match">Try another search or collection.</Empty>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}>
              <SortableContext items={shown} strategy={verticalListSortingStrategy}>
                <ul className="flex flex-col gap-2">
                  {shown.map((link) => (
                    <Row
                      key={link.id}
                      link={link}
                      collection={collections.find((c) => c.id === link.collection_id)?.name}
                      onToggle={() => toggle(link)}
                      onEdit={() => setEditing(link)}
                      onRemove={() => setRemoving(link)}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </div>
        <aside className="hidden xl:block">
          <div className="sticky top-9">
            <PagePreview
              page={buildPage(user, links, notes, collections)}
              theme={resolveTheme(user.theme)}
              className="h-[min(38rem,calc(100dvh-5rem))]"
            />
          </div>
        </aside>
      </div>

      {editing && (
        <LinkEditor
          link={editing === "new" ? null : editing}
          collections={collections}
          collectionId={typeof filter === "number" ? filter : null}
          onSaved={replace}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <Confirm
          title={`Delete "${removing.title}"?`}
          body="It will disappear from your page straight away. This can't be undone."
          action="Delete link"
          busy={busy}
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        />
      )}
      {managing && (
        <CollectionManager
          collections={collections}
          onChange={setCollections}
          onDeleted={(id) => {
            if (filter === id) setFilter("all");
            setLinks(
              (all) =>
                all?.map((l) => (l.collection_id === id ? { ...l, collection_id: null } : l)) ??
                null,
            );
          }}
          onClose={() => setManaging(false)}
        />
      )}
    </>
  );
}

function Row({
  link,
  collection,
  onToggle,
  onEdit,
  onRemove,
}: {
  link: LinkItem;
  collection?: string;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link.id,
  });
  const state = linkState(link);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`card relative flex items-center gap-1.5 py-3 pl-1.5 pr-2 sm:gap-3 sm:pr-3 ${
        isDragging ? "z-10 border-pine shadow-lg" : ""
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder ${link.title}`}
        className="flex h-11 w-8 shrink-0 cursor-grab! touch-none items-center justify-center rounded-lg text-muted hover:text-ink active:cursor-grabbing!"
      >
        <GripVertical className="size-4.5" />
      </button>
      <LinkIcon url={link.url} className="hidden size-5 sm:block" />
      <div className="min-w-0 flex-1">
        <p className={`truncate font-semibold ${state === "live" ? "" : "text-muted"}`}>
          {link.title}
        </p>
        <p className="truncate text-sm text-muted">{prettyUrl(link.url)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 empty:hidden">
          {state === "blocked" && <Badge tone="bad">Blocked by an admin</Badge>}
          {state === "scheduled" && (
            <Badge tone="warn">Appears {dateTime(link.starts_at!)}</Badge>
          )}
          {state === "ended" && <Badge>Ended {dateTime(link.ends_at!)}</Badge>}
          {state === "live" && link.ends_at && (
            <Badge tone="warn">Until {dateTime(link.ends_at)}</Badge>
          )}
          {link.is_featured && <Badge tone="good">Featured</Badge>}
          {collection && <Badge>{collection}</Badge>}
          {link.clicks > 0 && (
            <span className="text-xs text-muted">{plural(link.clicks, "click")}</span>
          )}
        </div>
      </div>
      <Switch
        label={`Show ${link.title} on my page`}
        checked={link.is_public}
        onChange={onToggle}
      />
      <div className="flex">
        <IconButton label={`Edit ${link.title}`} onClick={onEdit}>
          <Pencil className="size-4" />
        </IconButton>
        <IconButton label={`Delete ${link.title}`} onClick={onRemove}>
          <Trash2 className="size-4" />
        </IconButton>
      </div>
    </li>
  );
}
