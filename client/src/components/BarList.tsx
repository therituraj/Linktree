import { count } from "../utils/format";

export default function BarList({
  items,
  empty,
  color = "var(--color-views)",
}: {
  items: { key: string | number; label: string; value: number }[];
  empty: string;
  color?: string;
}) {
  if (items.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value));
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li key={item.key}>
          <div className="mb-1.5 flex justify-between gap-4 text-sm">
            <span className="truncate" title={item.label}>
              {item.label}
            </span>
            <span className="font-semibold tabular-nums">{count(item.value)}</span>
          </div>
          <div
            className="h-2 rounded-r"
            style={{ width: `${Math.max(1, (item.value / max) * 100)}%`, background: color }}
          />
        </li>
      ))}
    </ul>
  );
}
