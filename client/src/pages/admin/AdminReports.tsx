import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import { buttonClass } from "../../components/buttonClass";
import { Badge, Button, Empty, LoadError, Pager, Segmented, Skeleton } from "../../components/ui";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { Paged } from "../../types";
import { dateTime } from "../../utils/format";

type Status = "open" | "resolved" | "dismissed";

interface Report {
  id: number;
  reason: string;
  details: string | null;
  status: Status;
  created_at: string;
  user: { id: number; username: string; is_suspended: boolean };
}

const reasons: Record<string, string> = {
  spam: "Spam or misleading links",
  scam: "Scam, phishing or malware",
  impersonation: "Pretends to be someone else",
  harmful: "Harmful or illegal content",
  other: "Something else",
};

export default function AdminReports() {
  useTitle("Reports | Linktree admin");
  const [status, setStatus] = useState<Status | "all">("open");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useLoad<Paged<Report>>(
    `/admin/reports?status=${status}&page=${page}`,
  );

  const update = async (report: Report, next: Status) => {
    try {
      await api.patch(`/admin/reports/${report.id}`, { status: next });
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Reports"
        actions={
          <Segmented
            label="Status"
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            options={[
              { value: "open", label: "Open" },
              { value: "resolved", label: "Resolved" },
              { value: "dismissed", label: "Dismissed" },
              { value: "all", label: "All" },
            ]}
          />
        }
      >
        Sent by visitors from the bottom of a page.
      </PageHeader>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-28" />
      ) : data.items.length === 0 ? (
        <Empty title={status === "open" ? "No open reports" : "No reports here"} />
      ) : (
        <ul className="card divide-y divide-line">
          {data.items.map((report) => (
            <li key={report.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="min-w-0 flex-1 basis-72">
                <p className="font-semibold wrap-anywhere">
                  @{report.user.username}: {reasons[report.reason] ?? report.reason}
                </p>
                {report.details && (
                  <p className="mt-1 whitespace-pre-line text-sm wrap-anywhere">{report.details}</p>
                )}
                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
                  {dateTime(report.created_at)}
                  {report.status !== "open" && (
                    <Badge tone={report.status === "resolved" ? "good" : "neutral"}>
                      {report.status === "resolved" ? "Resolved" : "Dismissed"}
                    </Badge>
                  )}
                  {report.user.is_suspended && <Badge tone="bad">Account suspended</Badge>}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/admin/users?id=${report.user.id}`}
                  className={buttonClass("secondary", "sm")}
                >
                  Review account
                </Link>
                {report.status === "open" ? (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => update(report, "dismissed")}>
                      Dismiss
                    </Button>
                    <Button size="sm" onClick={() => update(report, "resolved")}>
                      Resolve
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => update(report, "open")}>
                    Reopen
                  </Button>
                )}
              </div>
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
