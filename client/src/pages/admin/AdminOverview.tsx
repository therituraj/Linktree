import { useState } from "react";
import { Link } from "react-router-dom";
import BarList from "../../components/BarList";
import PageHeader from "../../components/PageHeader";
import StatTiles from "../../components/StatTiles";
import TrafficChart from "../../components/TrafficChart";
import { Avatar, LoadError, Segmented, Skeleton } from "../../components/ui";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { AdminUser, AnalyticsData } from "../../types";
import { count, plural, shortDate } from "../../utils/format";

interface OverviewData {
  users: number;
  new_users: number;
  suspended: number;
  links: number;
  notes: number;
  open_reports: number;
  traffic: AnalyticsData;
  recent_users: AdminUser[];
}

export default function AdminOverview() {
  useTitle("Admin | Linktree");
  const [days, setDays] = useState<"7" | "30" | "90">("30");
  const { data, error, loading, reload } = useLoad<OverviewData>(`/admin/overview?days=${days}`);

  return (
    <>
      <PageHeader
        title="Site overview"
        actions={
          <Segmented
            label="Period"
            value={days}
            onChange={setDays}
            options={[
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
              { value: "90", label: "90 days" },
            ]}
          />
        }
      />
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-36" />
      ) : (
        <div className={`flex flex-col gap-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {data.open_reports > 0 && (
            <p className="rounded-xl bg-sun-soft px-5 py-3.5 text-sm">
              {plural(data.open_reports, "report")} waiting for review.{" "}
              <Link to="/admin/reports" className="font-semibold underline underline-offset-4">
                Review reports
              </Link>
            </p>
          )}
          <dl className="card grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4">
            {[
              ["Users", count(data.users), `${count(data.new_users)} new in ${days} days`],
              ["Suspended", count(data.suspended), "Accounts that can't sign in"],
              ["Links", count(data.links), "Public and private"],
              ["Notes", count(data.notes), "Public and private"],
            ].map(([label, value, detail]) => (
              <div key={label} className="bg-surface p-4 sm:p-5">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="mt-1 text-2xl font-bold sm:text-3xl">{value}</dd>
                <dd className="mt-1 text-sm text-muted">{detail}</dd>
              </div>
            ))}
          </dl>
          <section>
            <h2 className="mb-3 text-lg font-bold">Traffic across all pages</h2>
            <StatTiles data={data.traffic} />
          </section>
          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-bold">Views and clicks per day</h2>
            <TrafficChart data={data.traffic.series} />
          </section>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className="card p-5 sm:p-6">
              <div className="mb-3 flex justify-between gap-4">
                <h2 className="font-bold">Newest users</h2>
                <Link to="/admin/users" className="text-sm font-semibold text-pine hover:underline">
                  All users
                </Link>
              </div>
              <ul className="divide-y divide-line">
                {data.recent_users.map((user) => (
                  <li key={user.id} className="flex items-center gap-3 py-2.5 text-sm">
                    <Avatar src={user.avatar_url} name={user.username} className="size-8 text-xs" />
                    <span className="min-w-0 flex-1 truncate font-medium">@{user.username}</span>
                    <span className="text-muted">{shortDate(user.created_at)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card p-5 sm:p-6">
              <h2 className="mb-4 font-bold">Views by source</h2>
              <BarList
                items={data.traffic.sources.map((s) => ({ key: s.label, ...s }))}
                empty="No views in this period."
              />
            </section>
          </div>
        </div>
      )}
    </>
  );
}
