import { useState } from "react";
import BarList from "../../components/BarList";
import PageHeader from "../../components/PageHeader";
import StatTiles from "../../components/StatTiles";
import TrafficChart from "../../components/TrafficChart";
import { LoadError, Segmented, Skeleton } from "../../components/ui";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { AnalyticsData } from "../../types";

export default function Analytics() {
  useTitle("Analytics | Linktree");
  const [range, setRange] = useState<"7d" | "30d" | "90d">("30d");
  const { data, error, loading, reload } = useLoad<AnalyticsData>(`/analytics?range=${range}`);

  return (
    <>
      <PageHeader
        title="Analytics"
        actions={
          <Segmented
            label="Period"
            value={range}
            onChange={setRange}
            options={[
              { value: "7d", label: "7 days" },
              { value: "30d", label: "30 days" },
              { value: "90d", label: "90 days" },
            ]}
          />
        }
      >
        Your own visits aren't counted.
      </PageHeader>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-36" />
      ) : (
        <div className={`flex flex-col gap-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
          <StatTiles data={data} />
          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-bold">Views and clicks per day</h2>
            <TrafficChart data={data.series} />
          </section>
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <section className="card p-5 sm:p-6">
              <h2 className="mb-4 font-bold">Clicks by link</h2>
              <BarList
                color="var(--color-clicks)"
                items={data.top_links.map((l) => ({ key: l.id, label: l.title, value: l.clicks }))}
                empty="No clicks in this period."
              />
            </section>
            <section className="card p-5 sm:p-6">
              <h2 className="mb-4 font-bold">Views by source</h2>
              <BarList
                items={data.sources.map((s) => ({ key: s.label, ...s }))}
                empty="No views in this period."
              />
            </section>
            <section className="card p-5 sm:p-6">
              <h2 className="mb-4 font-bold">Views by device</h2>
              <BarList
                items={data.devices.map((s) => ({ key: s.label, ...s }))}
                empty="No views in this period."
              />
            </section>
          </div>
        </div>
      )}
    </>
  );
}
