import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import api, { errorMessage } from "../../api/client";
import PasswordInput from "../../components/PasswordInput";
import { Button, Field } from "../../components/ui";
import { useAuth, type Session } from "../../context/auth";
import { useDebounced } from "../../hooks/useDebounced";
import { useTitle } from "../../hooks/useTitle";
import { fieldErrors, signUpSchema } from "../../utils/authSchema";
import { pageLabel } from "../../utils/format";

export default function SignUp() {
  useTitle("Create your page | Linktree");
  const { user, start } = useAuth();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    username: params.get("username") ?? "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState<{ name: string; available: boolean; reason: string } | null>(
    null,
  );

  const name = form.username.trim().toLowerCase();
  const settled = useDebounced(name);
  useEffect(() => {
    if (!signUpSchema.shape.username.safeParse(settled).success) return;
    let current = true;
    api
      .get(`/username-available/${settled}`)
      .then((res) => current && setCheck({ name: settled, ...res.data }))
      .catch(() => {}); // Signing up checks again, so this is only a hint.
    return () => {
      current = false;
    };
  }, [settled]);

  if (user) return <Navigate to="/dashboard" replace />;

  const checked = check?.name === name ? check : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = signUpSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      start((await api.post<Session>("/signup", parsed.data)).data);
    } catch (error) {
      setErrors({ form: errorMessage(error) });
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm px-5 py-12 sm:py-20">
      <h1 className="text-3xl font-bold">Create your page</h1>
      <p className="mt-2 text-muted">
        Already have one?{" "}
        <Link to="/signin" className="font-semibold text-pine underline underline-offset-4">
          Sign in
        </Link>
      </p>
      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        <Field
          label="Username"
          error={errors.username || (checked && !checked.available ? checked.reason : "")}
          hint={
            checked?.available
              ? `${pageLabel(name)} is available.`
              : `Your page will be at ${pageLabel(name || "username")}`
          }
        >
          {(props) => (
            <input
              {...props}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className="field"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
          )}
        </Field>
        <Field label="Email" error={errors.email} hint="Used to sign in. Never shown on your page.">
          {(props) => (
            <input
              {...props}
              type="email"
              autoComplete="email"
              className="field"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          )}
        </Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters.">
          {(props) => (
            <PasswordInput
              {...props}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          )}
        </Field>
        {errors.form && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
            {errors.form}
          </p>
        )}
        <Button type="submit" busy={busy}>
          Create page
        </Button>
      </form>
    </div>
  );
}
