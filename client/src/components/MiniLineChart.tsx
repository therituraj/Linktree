interface Series {
  name: string;
  color: string;
  values: number[];
  /** Fill the area under this series. Usually only the primary series. */
  fill?: boolean;
}

interface MiniLineChartProps {
  labels: string[];
  series: Series[];
  height?: number;
}

/**
 * Minimal SVG line/area chart with no external dependency. Renders in a
 * fixed local coordinate space and scales to its container via CSS, so it
 * stays responsive without a resize observer.
 */
export default function MiniLineChart({ labels, series, height = 200 }: MiniLineChartProps) {
  const width = 600;
  const padding = 20;

  const allValues = series.flatMap((s) => s.values);
  const max = Math.max(1, ...allValues);
  const stepX = (width - padding * 2) / Math.max(1, labels.length - 1);

  const pointsFor = (values: number[]) =>
    values.map((v, i) => {
      const x = padding + i * stepX;
      const y = height - padding - (v / max) * (height - padding * 2);
      return { x, y };
    });

  return (
    <div className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" preserveAspectRatio="none">
        {/* gridlines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={padding}
            x2={width - padding}
            y1={padding + f * (height - padding * 2)}
            y2={padding + f * (height - padding * 2)}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={1}
          />
        ))}

        {series.map((s) => {
          const pts = pointsFor(s.values);
          const linePoints = pts.map((p) => `${p.x},${p.y}`).join(" ");
          const areaPoints = `${padding},${height - padding} ${linePoints} ${width - padding},${
            height - padding
          }`;

          return (
            <g key={s.name}>
              {s.fill && <polygon points={areaPoints} fill={s.color} opacity={0.14} />}
              <polyline
                points={linePoints}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={2.5} fill={s.color}>
                  <title>{`${labels[i]}: ${s.values[i]}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>

      {/* Sparse x-axis labels: first, middle, last only, to stay legible on mobile */}
      <div className="flex justify-between font-mono text-[10px] text-mist-dim">
        <span>{labels[0]}</span>
        {labels.length > 2 && <span>{labels[Math.floor(labels.length / 2)]}</span>}
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
}