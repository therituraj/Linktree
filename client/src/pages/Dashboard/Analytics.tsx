import { useEffect, useMemo, useState } from "react";
import api from "../../api/AxiosInstance";
import DashboardLayout from "../../Layouts/DashboardLayout";
import MiniLineChart from "../../components/MiniLineChart";
import HorizontalBarList from "../../components/HorizontalBarList";
import {
  Eye,
  MousePointerClick,
  TrendingUp,
  Link2,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from "lucide-react";

type Range = "7d" | "30d" | "90d";

interface AnalyticsSummary {
  views: number;
  viewsChange: number; // percentage points vs. previous period
  clicks: number;
  clicksChange: number;
  ctr: number; // percentage, e.g. 39.5
  ctrChange: number;
}

interface TimeseriesPoint {
  date: string; // short label, e.g. "Aug 12"
  views: number;
  clicks: number;
}

interface TopLink {
  id: string | number;
  title: string;
  clicks: number;
}

interface SourceBreakdown {
  label: string;
  value: number;
}

interface AnalyticsData {
  summary: AnalyticsSummary;
  timeseries: TimeseriesPoint[];
  topLinks: TopLink[];
  sources: SourceBreakdown[];
}

const rangeOptions: { label: string; value: Range }[] = [
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
  { label: "90 days", value: "90d" },
];

const formatChange = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}%`;

const Analytics = () => {
  const [range, setRange] = useState<Range>("7d");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        // Adjust to your backend's real route/shape.
        const res = await api.get(`/analytics?range=${range}`);
        setData(res.data);
      } catch {
        setError("Couldn't load analytics right now.");
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [range]);

  const topLink = data?.topLinks?.[0];
  const topSource = useMemo(() => {
    if (!data?.sources?.length) return null;
    return [...data.sources].sort((a, b) => b.value - a.value)[0];
  }, [data]);

  return (
    <DashboardLayout title="Analytics" subtitle="How your page is performing">
      <div className="flex flex-col gap-8">
        {/* Range selector */}
        <div className="flex flex-wrap gap-2">
          {rangeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setRange(opt.value)}
              className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                range === opt.value
                  ? "bg-spectrum-linear text-void"
                  : "bg-white/5 text-mist-dim hover:text-mist"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center gap-2 text-sm text-mist-dim">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading analytics...
          </div>
        )}

        {!loading && error && (
          <div className="glass rounded-2xl p-10 text-center">
            <p className="text-sm text-mist-dim">{error}</p>
          </div>
        )}

        {!loading && !error && data && (
          <>
            {/* KPI cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <Eye className="h-4 w-4 text-cyan" />
                  <ChangeBadge value={data.summary.viewsChange} />
                </div>
                <p className="mt-4 font-display text-2xl font-bold text-mist">
                  {data.summary.views.toLocaleString()}
                </p>
                <p className="text-xs text-mist-dim">Profile views</p>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <MousePointerClick className="h-4 w-4 text-pink" />
                  <ChangeBadge value={data.summary.clicksChange} />
                </div>
                <p className="mt-4 font-display text-2xl font-bold text-mist">
                  {data.summary.clicks.toLocaleString()}
                </p>
                <p className="text-xs text-mist-dim">Link clicks</p>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <TrendingUp className="h-4 w-4 text-amber" />
                  <ChangeBadge value={data.summary.ctrChange} />
                </div>
                <p className="mt-4 font-display text-2xl font-bold text-mist">
                  {data.summary.ctr.toFixed(1)}%
                </p>
                <p className="text-xs text-mist-dim">Click-through rate</p>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <Link2 className="h-4 w-4 text-violet" />
                </div>
                <p className="mt-4 truncate font-display text-lg font-bold text-mist">
                  {topLink ? topLink.title : "—"}
                </p>
                <p className="text-xs text-mist-dim">
                  Top link{topLink ? ` · ${topLink.clicks.toLocaleString()} clicks` : ""}
                </p>
              </div>
            </div>

            {/* Trend chart */}
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow">views & clicks</p>
                <div className="flex items-center gap-4 font-mono text-[11px] text-mist-dim">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-cyan" /> Views
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-pink" /> Clicks
                  </span>
                </div>
              </div>

              {data.timeseries.length === 0 ? (
                <p className="mt-6 text-sm text-mist-dim">Not enough data yet for this range.</p>
              ) : (
                <div className="mt-4">
                  <MiniLineChart
                    labels={data.timeseries.map((p) => p.date)}
                    series={[
                      { name: "Views", color: "#22d3ee", values: data.timeseries.map((p) => p.views), fill: true },
                      { name: "Clicks", color: "#ec4899", values: data.timeseries.map((p) => p.clicks) },
                    ]}
                  />
                </div>
              )}
            </div>

            {/* Top links + sources */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="glass rounded-2xl p-6">
                <p className="eyebrow mb-4">top links</p>
                <HorizontalBarList
                  items={data.topLinks.map((l) => ({ id: l.id, label: l.title, value: l.clicks }))}
                  emptyMessage="No clicks recorded yet."
                />
              </div>

              <div className="glass rounded-2xl p-6">
                <p className="eyebrow mb-4">traffic sources</p>
                <HorizontalBarList
                  items={data.sources.map((s) => ({ id: s.label, label: s.label, value: s.value }))}
                  emptyMessage="No traffic recorded yet."
                />
              </div>
            </div>

            {/* Auto-generated insight */}
            {(topLink || topSource) && (
              <div className="glass flex items-start gap-3 rounded-2xl p-5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
                <p className="text-sm leading-relaxed text-mist-dim">
                  {topLink && (
                    <>
                      <span className="font-medium text-mist">{topLink.title}</span> drove the most
                      clicks this period.{" "}
                    </>
                  )}
                  {topSource && (
                    <>
                      Most of your traffic came from{" "}
                      <span className="font-medium text-mist">{topSource.label}</span>.{" "}
                    </>
                  )}
                  {data.summary.ctrChange !== 0 && (
                    <>
                      Your click-through rate is{" "}
                      <span className={data.summary.ctrChange > 0 ? "text-cyan" : "text-pink"}>
                        {formatChange(data.summary.ctrChange)}
                      </span>{" "}
                      vs. the previous period.
                    </>
                  )}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

const ChangeBadge = ({ value }: { value: number }) => {
  const positive = value >= 0;
  return (
    <span
      className={`flex items-center gap-0.5 font-mono text-xs ${positive ? "text-cyan" : "text-pink"}`}
    >
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {formatChange(value)}
    </span>
  );
};

export default Analytics;