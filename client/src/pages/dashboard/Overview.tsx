import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Plus } from "lucide-react";
import toast from "react-hot-toast";
import BarList from "../../components/BarList";
import LinkEditor from "../../components/LinkEditor";
import PageHeader from "../../components/PageHeader";
import StatTiles from "../../components/StatTiles";
import TrafficChart from "../../components/TrafficChart";
import { Button, LoadError, Skeleton } from "../../components/ui";
import { useUser } from "../../context/auth";
import { useContent } from "../../hooks/useContent";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { AnalyticsData } from "../../types";
import { copyText, pageLabel, pageUrl, shortDate } from "../../utils/format";

export default function Overview() {
  useTitle("Overview | Linktree");
  const user = useUser();
  const content = useContent();
  const stats = useLoad<AnalyticsData>("/analytics?range=30d");
  const [adding, setAdding] = useState(false);

  const steps = [
    { done: content.links.length > 0, label: "Add your first link", to: "/links" },
    { done: Boolean(user.bio), label: "Write a short bio", to: "/profile" },
    { done: Boolean(user.avatar_url), label: "Upload a picture", to: "/profile" },
    { done: Object.keys(user.theme).length > 0, label: "Pick a theme", to: "/appearance" },
  ];
  const remaining = steps.filter((s) => !s.done).length;
  const error = content.error || stats.error;

  const copy = async () => {
    if (await copyText(pageUrl(user.username))) toast.success("Address copied");
    else toast.error("Couldn't copy the address.");
  };

  return (
    <>
      <PageHeader
        title={`Hello, ${user.display_name || user.username}`}
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" /> Add link
          </Button>
        }
      >
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 text-left hover:text-ink"
        >
          {pageLabel(user.username)}
          <Copy className="size-4 shrink-0" aria-label="Copy address" />
        </button>
      </PageHeader>

      {!user.is_published && (
        <p className="mb-6 rounded-xl bg-sun-soft px-5 py-3.5 text-sm">
          Your page is unpublished, so only you can see it.{" "}
          <Link to="/settings" className="font-semibold underline underline-offset-4">
            Publish it in settings
          </Link>
        </p>
      )}

      {error ? (
        <LoadError
          message={error}
          onRetry={() => {
            content.reload();
            stats.reload();
          }}
        />
      ) : !content.ready || !stats.data ? (
        <Skeleton className="h-36" />
      ) : (
        <div className="flex flex-col gap-6">
          {remaining > 0 && (
            <section className="card p-5 sm:p-6">
              <h2 className="font-bold">Finish setting up your page</h2>
              <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
                {steps.map((step) => (
                  <li key={step.label} className="flex min-h-11 items-center gap-3 text-sm">
                    <span
                      className={`flex size-5 items-center justify-center rounded-full ${
                        step.done ? "bg-pine text-white" : "border-2 border-line-strong"
                      }`}
                    >
                      {step.done && <Check className="size-3" strokeWidth={3} aria-label="Done" />}
                    </span>
                    {step.done ? (
                      <span className="text-muted">{step.label}</span>
                    ) : (
                      <Link to={step.to} className="font-semibold underline underline-offset-4">
                        {step.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <StatTiles data={stats.data} />

          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-bold">Last 30 days</h2>
            <TrafficChart data={stats.data.series} />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-5 sm:p-6">
              <h2 className="mb-4 font-bold">Most opened links</h2>
              <BarList
                color="var(--color-clicks)"
                items={stats.data.top_links
                  .slice(0, 5)
                  .map((l) => ({ key: l.id, label: l.title, value: l.clicks }))}
                empty="Clicks appear here once visitors open your links."
              />
            </section>
            <section className="card p-5 sm:p-6">
              <div className="mb-2 flex justify-between gap-4">
                <h2 className="font-bold">Recent notes</h2>
                <Link to="/notes" className="text-sm font-semibold text-pine hover:underline">
                  All notes
                </Link>
              </div>
              {content.notes.length === 0 ? (
                <p className="mt-2 text-sm text-muted">You haven't written any notes yet.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {content.notes.slice(0, 4).map((note) => (
                    <li key={note.id} className="flex justify-between gap-4 py-2.5 text-sm">
                      <span className="truncate font-medium">{note.title}</span>
                      <span className="shrink-0 text-muted">
                        {note.updated_at ? shortDate(note.updated_at) : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}

      {adding && (
        <LinkEditor
          link={null}
          collections={content.collections}
          onSaved={(link) => {
            content.setLinks((all) => [...(all ?? []), link]);
            toast.success("Link added");
          }}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  );
}
