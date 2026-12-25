import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { AnalyticsData } from "../types";
import { count, dayLabel } from "../utils/format";

const series = [
  { key: "views", label: "Views", color: "var(--color-views)" },
  { key: "clicks", label: "Clicks", color: "var(--color-clicks)" },
] as const;

const HEIGHT = 240;
const PAD = { top: 12, right: 12, bottom: 26, left: 40 };

/** Round axis steps: 1, 2 or 5 times a power of ten, never fractional. */
function axisTicks(max: number): number[] {
  const rough = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].find((m) => m * power >= rough)! * power);
  const ticks = [0];
  while (ticks[ticks.length - 1] < max || ticks.length < 3) {
    ticks.push(ticks[ticks.length - 1] + step);
  }
  return ticks;
}

export default function TrafficChart({ data }: { data: AnalyticsData["series"] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const last = data.length - 1;
  const ticks = axisTicks(Math.max(...data.flatMap((d) => [d.views, d.clicks])));
  const top = ticks[ticks.length - 1];
  const plotWidth = Math.max(1, width - PAD.left - PAD.right);
  const base = HEIGHT - PAD.bottom;
  const x = (i: number) => PAD.left + (i / Math.max(1, last)) * plotWidth;
  const y = (v: number) => base - (v / top) * (base - PAD.top);
  const path = (key: "views" | "clicks") =>
    data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join("");

  // Evenly spaced dates, counted back so today is always labelled.
  const every = Math.max(1, Math.ceil(last / Math.max(1, Math.floor(plotWidth / 90))));
  const labelled = data.map((_, i) => i).filter((i) => (last - i) % every === 0);

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const offset = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD.left;
    setActive(Math.min(last, Math.max(0, Math.round((offset / plotWidth) * last))));
  };
  const step = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const by = e.key === "ArrowLeft" ? -1 : 1;
    setActive((i) => Math.min(last, Math.max(0, (i ?? last) + by)));
  };

  const point = active === null ? null : data[Math.min(active, last)];

  return (
    <div>
      <ul className="mb-3 flex gap-5 text-sm text-muted">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded-full" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>

      <div ref={box} className="relative">
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          tabIndex={0}
          aria-label={`Views and clicks per day, ${dayLabel(data[0].date)} to ${dayLabel(data[last].date)}. Use the arrow keys to read each day.`}
          className="block touch-pan-y"
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={step}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--color-line)"
              />
              <text
                x={PAD.left - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-muted text-xs tabular-nums"
              >
                {tick >= 10_000 ? `${tick / 1000}K` : count(tick)}
              </text>
            </g>
          ))}
          {labelled.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={HEIGHT - 6}
              textAnchor={x(i) < PAD.left + 20 ? "start" : i === last ? "end" : "middle"}
              className="fill-muted text-xs"
            >
              {dayLabel(data[i].date)}
            </text>
          ))}

          <path
            d={`${path("views")}L${x(last)},${base}L${x(0)},${base}Z`}
            fill="var(--color-views)"
            opacity={0.1}
          />
          {series.map((s) => (
            <path
              key={s.key}
              d={path(s.key)}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}

          {point && active !== null && (
            <g>
              <line
                x1={x(active)}
                x2={x(active)}
                y1={PAD.top}
                y2={base}
                stroke="var(--color-line-strong)"
              />
              {series.map((s) => (
                <circle
                  key={s.key}
                  cx={x(active)}
                  cy={y(point[s.key])}
                  r={5}
                  fill={s.color}
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                />
              ))}
            </g>
          )}
        </svg>

        {point && active !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 rounded-lg bg-ink px-3 py-2 text-xs text-white"
            style={
              x(active) > width / 2
                ? { right: width - x(active) + 12 }
                : { left: x(active) + 12 }
            }
          >
            <p className="font-semibold">{dayLabel(point.date)}</p>
            {series.map((s) => (
              <p key={s.key} className="mt-0.5 whitespace-nowrap tabular-nums">
                {count(point[s.key])} {s.label.toLowerCase()}
              </p>
            ))}
          </div>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="w-fit text-muted hover:text-ink">Show as table</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-surface text-muted">
              <tr>
                <th className="py-1.5 font-medium">Day (UTC)</th>
                <th className="py-1.5 text-right font-medium">Views</th>
                <th className="py-1.5 text-right font-medium">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.date} className="border-t border-line">
                  <td className="py-1.5">{dayLabel(d.date)}</td>
                  <td className="py-1.5 text-right">{count(d.views)}</td>
                  <td className="py-1.5 text-right">{count(d.clicks)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
