import { useState } from "react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import LinkIcon from "../../components/LinkIcon";
import PageHeader from "../../components/PageHeader";
import SearchInput from "../../components/SearchInput";
import {
  Badge,
  Button,
  Empty,
  LoadError,
  Pager,
  Segmented,
  Skeleton,
} from "../../components/ui";
import { useDebounced } from "../../hooks/useDebounced";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { Paged } from "../../types";
import { plural, prettyUrl } from "../../utils/format";

interface AdminLink {
  id: number;
  title: string;
  url: string;
  username: string;
  is_blocked: boolean;
  clicks: number;
}

export default function AdminLinks() {
  useTitle("Links | Linktree admin");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "live" | "blocked">("all");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<number | null>(null);
  const q = useDebounced(query);
  const { data, error, reload } = useLoad<Paged<AdminLink>>(
    `/admin/links?${new URLSearchParams({ q, status, page: String(page) })}`,
  );

  const toggle = async (link: AdminLink) => {
    setBusy(link.id);
    try {
      await api.patch(`/admin/links/${link.id}`, { is_blocked: !link.is_blocked });
      toast.success(link.is_blocked ? "Link unblocked" : "Link blocked");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader title="Links">
        Public links across all pages. Blocking one hides it until an admin unblocks it.
      </PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          label="Search by title, address or username"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
        <Segmented
          label="Status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All" },
            { value: "live", label: "Allowed" },
            { value: "blocked", label: "Blocked" },
          ]}
        />
      </div>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton rows={5} className="h-16" />
      ) : data.items.length === 0 ? (
        <Empty title="No links match" />
      ) : (
        <ul className="card divide-y divide-line">
          {data.items.map((link) => (
            <li key={link.id} className="flex items-center gap-4 px-5 py-3.5 text-sm">
              <LinkIcon url={link.url} className="hidden size-5 sm:block" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{link.title}</p>
                {/* Shown as text: an admin shouldn't open a suspicious link by accident. */}
                <p className="text-muted wrap-anywhere">{prettyUrl(link.url)}</p>
                <p className="mt-0.5 text-muted">
                  @{link.username}, {plural(link.clicks, "click")}
                </p>
              </div>
              {link.is_blocked && <Badge tone="bad">Blocked</Badge>}
              <Button
                size="sm"
                variant="secondary"
                busy={busy === link.id}
                onClick={() => toggle(link)}
              >
                {link.is_blocked ? "Unblock" : "Block"}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {data && (
        <Pager page={page} total={data.total} pageSize={data.page_size} onChange={setPage} />
      )}
    </>
  );
}
