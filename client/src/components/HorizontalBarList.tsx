interface BarItem {
  id: string | number;
  label: string;
  value: number;
}

interface HorizontalBarListProps {
  items: BarItem[];
  emptyMessage?: string;
}

export default function HorizontalBarList({
  items,
  emptyMessage = "Nothing to show yet.",
}: HorizontalBarListProps) {
  if (items.length === 0) {
    return <p className="text-xs text-mist-dim">{emptyMessage}</p>;
  }

  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <div key={item.id}>
          <div className="mb-1 flex items-center justify-between gap-3 text-xs">
            <span className="truncate text-mist">{item.label}</span>
            <span className="shrink-0 font-mono text-mist-dim">{item.value.toLocaleString()}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-spectrum-linear transition-all"
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}