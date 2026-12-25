import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Share2 } from "lucide-react";
import api, { errorMessage } from "../../api/client";
import PageView from "../../components/PageView";
import ShareDialog from "../../components/ShareDialog";
import { Button, Field, LoadError, Modal } from "../../components/ui";
import { useTitle } from "../../hooks/useTitle";
import { pageStyle, resolveTheme } from "../../theme/theme";
import type { PublicProfile } from "../../types";
import NotFound from "./NotFound";

export default function ProfilePage() {
  const { username = "" } = useParams();
  const [params] = useSearchParams();
  const ref = (params.get("ref") ?? params.get("utm_source") ?? "").slice(0, 40);

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [failure, setFailure] = useState<{ missing: boolean; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [dialog, setDialog] = useState<"share" | "report" | null>(null);

  useEffect(() => {
    let current = true;
    setProfile(null);
    setFailure(null);
    const path = `/profile/${encodeURIComponent(username)}`;
    api
      .get<PublicProfile>(path)
      .then((res) => {
        if (!current) return;
        setProfile(res.data);
        // Counting a visit must never get in the way of showing the page.
        api.post(`${path}/view`, { referrer: document.referrer, ref }).catch(() => {});
      })
      .catch((e) => {
        if (!current) return;
        const missing = axios.isAxiosError(e) && e.response?.status === 404;
        setFailure({ missing, message: errorMessage(e) });
      });
    return () => {
      current = false;
    };
  }, [username, ref, attempt]);

  useTitle(profile ? profile.display_name || `@${profile.username}` : "Linktree");

  if (failure?.missing) return <NotFound username={username} />;
  if (failure) {
    return (
      <main className="mx-auto max-w-lg px-4 py-24">
        <LoadError message={failure.message} onRetry={() => setAttempt(attempt + 1)} />
      </main>
    );
  }
  if (!profile) return <main className="min-h-dvh" role="status" aria-label="Loading" />;

  const theme = resolveTheme(profile.theme);

  return (
    <main className="flex min-h-dvh flex-col" style={pageStyle(theme)}>
      {profile.is_owner && (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-ink px-4 py-2.5 text-sm text-white">
          <span>
            {profile.is_published
              ? "This is what visitors see."
              : "Your page is unpublished. Only you can see it."}
          </span>
          <Link
            to={profile.is_published ? "/links" : "/settings"}
            className="font-semibold underline underline-offset-4"
          >
            {profile.is_published ? "Edit page" : "Publish it in settings"}
          </Link>
        </div>
      )}
      <div className="relative flex-1">
        <button
          type="button"
          aria-label="Share this page"
          title="Share this page"
          onClick={() => setDialog("share")}
          className="absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full transition-opacity hover:opacity-60"
        >
          <Share2 className="size-5" />
        </button>
        <PageView
          page={profile}
          theme={theme}
          className="bg-transparent! sm:pt-20"
          onOpen={(link) => {
            api
              .post(`/links/${link.id}/click`, { referrer: document.referrer, ref })
              .catch(() => {});
          }}
          footer={
            <p className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
              <Link to="/" className="underline-offset-4 hover:underline">
                Made with linktree
              </Link>
              {!profile.is_owner && (
                <button
                  type="button"
                  onClick={() => setDialog("report")}
                  className="underline-offset-4 hover:underline"
                >
                  Report this page
                </button>
              )}
            </p>
          }
        />
      </div>
      {dialog === "share" && (
        <ShareDialog username={profile.username} onClose={() => setDialog(null)} />
      )}
      {dialog === "report" && (
        <ReportDialog username={profile.username} onClose={() => setDialog(null)} />
      )}
    </main>
  );
}

const reasons = [
  ["spam", "Spam or misleading links"],
  ["scam", "Scam, phishing or malware"],
  ["impersonation", "Pretends to be someone else"],
  ["harmful", "Harmful or illegal content"],
  ["other", "Something else"],
] as const;

function ReportDialog({ username, onClose }: { username: string; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reason) return setError("Choose a reason.");
    setBusy(true);
    try {
      await api.post(`/profile/${encodeURIComponent(username)}/report`, { reason, details });
      toast.success("Report sent. An admin will look at it.");
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Modal title={`Report @${username}`} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5 font-sans">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">What's wrong with this page?</legend>
          {reasons.map(([value, label]) => (
            <label key={value} className="flex min-h-10 items-center gap-3 text-sm">
              <input
                type="radio"
                name="reason"
                className="size-4 accent-pine"
                checked={reason === value}
                onChange={() => setReason(value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <Field label="Details (optional)" error={error}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              maxLength={500}
              className="field"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
            />
          )}
        </Field>
        <Button type="submit" busy={busy}>
          Send report
        </Button>
      </form>
    </Modal>
  );
}
