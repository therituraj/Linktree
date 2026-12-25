import { useState, type FormEvent, type ReactNode } from "react";
import toast from "react-hot-toast";
import api, { clearToken, errorMessage } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import PasswordInput from "../../components/PasswordInput";
import { Button, Field, Modal, SwitchRow } from "../../components/ui";
import { useAuth, useUser, type Session } from "../../context/auth";
import { useTitle } from "../../hooks/useTitle";
import type { User } from "../../types";
import { shortDate } from "../../utils/format";

export default function Settings() {
  useTitle("Settings | Linktree");
  const user = useUser();
  const { setUser } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const publish = async (is_published: boolean) => {
    try {
      setUser((await api.put<User>("/me", { is_published })).data);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const download = async () => {
    try {
      const res = await api.get("/me/export");
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${user.username}-export.json`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader title="Settings" />
      <div className="card max-w-2xl divide-y divide-line">
        <Section title="Account">
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="font-medium wrap-anywhere">{user.email}</dd>
            </div>
            {user.created_at && (
              <div>
                <dt className="text-muted">Member since</dt>
                <dd className="font-medium">{shortDate(user.created_at)}</dd>
              </div>
            )}
          </dl>
        </Section>
        <Section title="Visibility">
          <SwitchRow
            label="Publish my page"
            hint="When off, visitors see a page that says nothing is here."
            checked={user.is_published}
            onChange={publish}
          />
        </Section>
        <Section title="Password">
          <PasswordForm />
        </Section>
        <Section title="Your data">
          <p className="mb-4 text-sm text-muted">
            Download your profile, links, notes and collections as a JSON file.
          </p>
          <Button variant="secondary" onClick={download}>
            Download my data
          </Button>
        </Section>
        <Section title="Delete account">
          <p className="mb-4 text-sm text-muted">
            Removes your page, links, notes and statistics for good.
          </p>
          <Button variant="danger" onClick={() => setDeleting(true)}>
            Delete my account
          </Button>
        </Section>
      </div>
      {deleting && <DeleteDialog onClose={() => setDeleting(false)} />}
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="p-5 sm:p-6">
      <h2 className="mb-4 font-bold">{title}</h2>
      {children}
    </section>
  );
}

function PasswordForm() {
  const { start } = useAuth();
  const [form, setForm] = useState({ current_password: "", new_password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.new_password.length < 8) return setError("Use at least 8 characters.");
    setBusy(true);
    setError("");
    try {
      start((await api.put<Session>("/me/password", form)).data);
      setForm({ current_password: "", new_password: "" });
      toast.success("Password changed");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex max-w-sm flex-col gap-4">
      <Field label="Current password">
        {(props) => (
          <PasswordInput
            {...props}
            autoComplete="current-password"
            value={form.current_password}
            onChange={(e) => setForm({ ...form, current_password: e.target.value })}
          />
        )}
      </Field>
      <Field label="New password" error={error} hint="Changing it signs out your other devices.">
        {(props) => (
          <PasswordInput
            {...props}
            autoComplete="new-password"
            value={form.new_password}
            onChange={(e) => setForm({ ...form, new_password: e.target.value })}
          />
        )}
      </Field>
      <Button type="submit" variant="secondary" busy={busy} className="self-start">
        Change password
      </Button>
    </form>
  );
}

function DeleteDialog({ onClose }: { onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/me/delete", { password });
      clearToken();
      // A full load, so nothing from the deleted account stays in memory.
      window.location.assign("/");
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Modal title="Delete your account?" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <p className="text-sm leading-relaxed text-muted">
          Everything goes, and there's no way to get it back. Download your data first if you want
          a copy.
        </p>
        <Field label="Enter your password to confirm" error={error}>
          {(props) => (
            <PasswordInput
              {...props}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep my account
          </Button>
          <Button type="submit" variant="danger" busy={busy} disabled={!password}>
            Delete account
          </Button>
        </div>
      </form>
    </Modal>
  );
}
