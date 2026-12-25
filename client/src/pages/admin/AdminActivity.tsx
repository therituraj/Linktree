import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import { Empty, LoadError, Pager, Skeleton } from "../../components/ui";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { Paged } from "../../types";
import { dateTime } from "../../utils/format";

interface Action {
  id: number;
  admin_name: string;
  action: string;
  target: string;
  created_at: string;
}

export default function AdminActivity() {
  useTitle("Activity | Linktree admin");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useLoad<Paged<Action>>(`/admin/activity?page=${page}`);

  return (
    <>
      <PageHeader title="Activity">Every change made by an admin, newest first.</PageHeader>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton rows={5} className="h-12" />
      ) : data.items.length === 0 ? (
        <Empty title="Nothing yet">Suspensions, blocked links and other changes appear here.</Empty>
      ) : (
        <ol className="card divide-y divide-line">
          {data.items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-5 py-3.5 text-sm"
            >
              <span className="min-w-0 wrap-anywhere">
                {item.action} <strong className="font-semibold">{item.target}</strong>
              </span>
              <span className="text-muted">
                @{item.admin_name}, {dateTime(item.created_at)}
              </span>
            </li>
          ))}
        </ol>
      )}
      {data && (
        <Pager page={page} total={data.total} pageSize={data.page_size} onChange={setPage} />
      )}
    </>
  );
}
