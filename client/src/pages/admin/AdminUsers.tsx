import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Copy, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import SearchInput from "../../components/SearchInput";
import { buttonClass } from "../../components/buttonClass";
import { Avatar, Badge, Button, Confirm, Empty, LoadError, Modal, Pager, Segmented, Skeleton } from "../../components/ui";
import { useUser } from "../../context/auth";
import { useDebounced } from "../../hooks/useDebounced";
import { useLoad } from "../../hooks/useLoad";
import { useTitle } from "../../hooks/useTitle";
import type { AdminUser, Paged } from "../../types";
import { copyText, count, plural, prettyUrl, shortDate } from "../../utils/format";

type Status = "all" | "active" | "suspended" | "admin";

export default function AdminUsers() {
  useTitle("Users | Linktree admin");
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [page, setPage] = useState(1);
  const q = useDebounced(query);
  const { data, error, loading, reload } = useLoad<Paged<AdminUser>>(
    `/admin/users?${new URLSearchParams({ q, status, page: String(page) })}`,
  );
  // Kept in the address so a report can link straight to an account.
  const openId = Number(params.get("id")) || null;
  const open = (id: number | null) => setParams(id ? { id: String(id) } : {});

  return (
    <>
      <PageHeader title="Users">{data ? plural(data.total, "account") : undefined}</PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          label="Search by name, username or email"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        />
        <Segmented
          label="Status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All" },
            { value: "active", label: "Active" },
            { value: "suspended", label: "Suspended" },
            { value: "admin", label: "Admins" },
          ]}
        />
      </div>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Skeleton rows={5} className="h-14" />
      ) : data.items.length === 0 ? (
        <Empty title="No accounts match" />
      ) : (
        <div className={`card overflow-x-auto ${loading ? "opacity-60" : ""}`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">User</th>
                <th className="hidden px-3 py-3 font-medium sm:table-cell">Status</th>
                <th className="hidden px-3 py-3 text-right font-medium md:table-cell">Links</th>
                <th className="hidden px-3 py-3 text-right font-medium md:table-cell">Views</th>
                <th className="hidden px-3 py-3 font-medium lg:table-cell">Joined</th>
                <th className="px-5 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.items.map((user) => (
                <tr key={user.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={user.avatar_url} name={user.username} className="size-9 text-sm" />
                      <div className="min-w-0">
                        <p className="font-semibold wrap-anywhere">@{user.username}</p>
                        <p className="text-muted wrap-anywhere">{user.email}</p>
                        <div className="mt-1 sm:hidden">
                          <StatusBadges user={user} />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-3 py-3 sm:table-cell">
                    <StatusBadges user={user} />
                  </td>
                  <td className="hidden px-3 py-3 text-right tabular-nums md:table-cell">
                    {count(user.links)}
                  </td>
                  <td className="hidden px-3 py-3 text-right tabular-nums md:table-cell">
                    {count(user.views)}
                  </td>
                  <td className="hidden whitespace-nowrap px-3 py-3 text-muted lg:table-cell">
                    {shortDate(user.created_at)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label={`Manage @${user.username}`}
                      onClick={() => open(user.id)}
                    >
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && (
        <Pager page={page} total={data.total} pageSize={data.page_size} onChange={setPage} />
      )}
      {openId && <UserDialog key={openId} id={openId} onChanged={reload} onClose={() => open(null)} />}
    </>
  );
}

function StatusBadges({ user }: { user: AdminUser }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {user.is_suspended ? (
        <Badge tone="bad">Suspended</Badge>
      ) : user.is_published ? (
        <Badge tone="good">Active</Badge>
      ) : (
        <Badge>Unpublished</Badge>
      )}
      {user.role === "admin" && <Badge tone="warn">Admin</Badge>}
    </span>
  );
}

interface UserDetail extends AdminUser {
  bio: string | null;
  public_links: { id: number; title: string; url: string; is_blocked: boolean }[];
}

type Action = "suspend" | "role" | "reset" | "delete";

function UserDialog({
  id,
  onChanged,
  onClose,
}: {
  id: number;
  onChanged: () => void;
  onClose: () => void;
}) {
  const me = useUser();
  const { data: user, error, reload } = useLoad<UserDetail>(`/admin/users/${id}`);
  const [action, setAction] = useState<Action | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (error) {
    return (
      <Modal title="User" onClose={onClose}>
        <LoadError message={error} onRetry={reload} />
      </Modal>
    );
  }
  if (!user) {
    return (
      <Modal title="User" onClose={onClose}>
        <Skeleton />
      </Modal>
    );
  }

  const path = `/admin/users/${id}`;
  const name = `@${user.username}`;
  const isAdmin = user.role === "admin";

  const actions: Record<
    Action,
    { title: string; body: string; label: string; run: () => Promise<unknown> }
  > = {
    suspend: {
      title: `Suspend ${name}?`,
      body: "Their page goes offline and they're signed out. Nothing is deleted, and you can reactivate the account later.",
      label: "Suspend account",
      run: () => api.patch(path, { is_suspended: true }),
    },
    role: isAdmin
      ? {
          title: `Remove ${name} as an admin?`,
          body: "They keep their own account and page.",
          label: "Remove admin role",
          run: () => api.patch(path, { role: "user" }),
        }
      : {
          title: `Make ${name} an admin?`,
          body: "They'll be able to see every account's email address, and suspend or delete accounts.",
          label: "Make admin",
          run: () => api.patch(path, { role: "admin" }),
        },
    reset: {
      title: `Reset the password of ${name}?`,
      body: "Their current password stops working and they're signed out everywhere. You'll get a temporary password to pass on.",
      label: "Reset password",
      run: async () => {
        const res = await api.post<{ temporary_password: string }>(`${path}/reset-password`);
        setPassword(res.data.temporary_password);
      },
    },
    delete: {
      title: `Delete ${name}?`,
      body: "This removes the account with its page, links, notes and statistics. It can't be undone. To take a page offline, suspend it instead.",
      label: "Delete account",
      run: () => api.delete(path),
    },
  };

  const perform = async (work: () => Promise<unknown>, closes = false) => {
    setBusy(true);
    try {
      await work();
      onChanged();
      if (closes) onClose();
      else reload();
      setAction(null);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (action) {
    const { title, body, label, run } = actions[action];
    return (
      <Confirm
        title={title}
        body={body}
        action={label}
        busy={busy}
        onConfirm={() => perform(run, action === "delete")}
        onClose={() => setAction(null)}
      />
    );
  }

  return (
    <Modal wide title={name} onClose={onClose}>
      {password && (
        <div className="mb-5 rounded-lg bg-sun-soft p-4 text-sm">
          <p>Temporary password. Send it privately: it won't be shown again.</p>
          <div className="mt-2 flex items-center gap-3">
            <code className="select-all font-mono text-base font-semibold">{password}</code>
            <Button
              size="sm"
              variant="secondary"
              onClick={async () =>
                (await copyText(password)) ? toast.success("Copied") : toast.error("Couldn't copy.")
              }
            >
              <Copy className="size-4" /> Copy
            </Button>
          </div>
        </div>
      )}
      <div className="flex items-start gap-4">
        <Avatar src={user.avatar_url} name={user.username} className="size-14 text-xl" />
        <div className="min-w-0">
          {user.display_name && <p className="font-semibold wrap-anywhere">{user.display_name}</p>}
          <p className="text-sm text-muted wrap-anywhere">{user.email}</p>
          <div className="mt-1.5">
            <StatusBadges user={user} />
          </div>
        </div>
      </div>
      {user.bio && <p className="mt-4 text-sm wrap-anywhere">{user.bio}</p>}
      <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm sm:grid-cols-5">
        {[
          ["Joined", shortDate(user.created_at)],
          ["Last sign-in", shortDate(user.last_login_at)],
          ["Links", count(user.links)],
          ["Notes", count(user.notes)],
          ["Views", count(user.views)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mb-2 mt-5 text-sm font-bold">Public links</h3>
      {user.public_links.length === 0 ? (
        <p className="text-sm text-muted">None.</p>
      ) : (
        <ul className="max-h-52 divide-y divide-line overflow-y-auto">
          {user.public_links.map((link) => (
            <li key={link.id} className="flex items-center gap-3 py-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{link.title}</p>
                <p className="truncate text-muted">{prettyUrl(link.url)}</p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() =>
                  perform(() =>
                    api.patch(`/admin/links/${link.id}`, { is_blocked: !link.is_blocked }),
                  )
                }
              >
                {link.is_blocked ? "Unblock" : "Block"}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
        {!user.is_suspended && user.is_published && (
          <a
            href={`/${user.username}`}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("secondary", "sm")}
          >
            <ExternalLink className="size-4" /> View page
          </a>
        )}
        {me.id === user.id ? (
          <p className="self-center text-sm text-muted">
            This is you. Manage your own account in settings.
          </p>
        ) : (
          <>
            {user.is_suspended ? (
              <Button
                size="sm"
                busy={busy}
                onClick={() => perform(() => api.patch(path, { is_suspended: false }))}
              >
                Reactivate
              </Button>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setAction("suspend")}>
                Suspend
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setAction("role")}>
              {isAdmin ? "Remove admin role" : "Make admin"}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setAction("reset")}>
              Reset password
            </Button>
            <Button size="sm" variant="danger" onClick={() => setAction("delete")}>
              Delete
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
}
