import type { AnalyticsData, Totals } from "../types";
import { count } from "../utils/format";

const tiles: { key: keyof Totals; label: string; hint: string }[] = [
  { key: "views", label: "Views", hint: "Times the page was opened" },
  { key: "visitors", label: "Visitors", hint: "Different people, counted once a day" },
  { key: "clicks", label: "Clicks", hint: "Times a link was opened" },
  { key: "click_rate", label: "Click rate", hint: "Visitors who opened at least one link" },
];

export default function StatTiles({ data }: { data: AnalyticsData }) {
  return (
    <dl className="card grid grid-cols-2 gap-px overflow-hidden bg-line lg:grid-cols-4">
      {tiles.map(({ key, label, hint }) => {
        const now = data.totals[key];
        const change = now - data.previous[key];
        const rate = key === "click_rate";
        const amount = rate ? `${Math.abs(change).toFixed(1)} pts` : count(Math.abs(change));
        return (
          <div key={key} className="bg-surface p-4 sm:p-5" title={hint}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-bold sm:text-3xl">
              {rate ? `${now}%` : count(now)}
            </dd>
            <dd
              className={`mt-1 text-sm ${change > 0 ? "text-pine" : change < 0 ? "text-danger" : "text-muted"}`}
            >
              {change === 0 ? "No change" : `${change > 0 ? "Up" : "Down"} ${amount}`}
              <span className="text-muted"> on the {data.days} days before</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
