export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-extrabold ${className}`}>
      <img src="/favicon.svg" alt="" className="size-7" />
      linktree
    </span>
  );
}
