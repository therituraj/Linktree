import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import api, { errorMessage } from "../../api/client";
import PasswordInput from "../../components/PasswordInput";
import { Button, Field } from "../../components/ui";
import { useAuth, type Session } from "../../context/auth";
import { useTitle } from "../../hooks/useTitle";
import { fieldErrors, signInSchema } from "../../utils/authSchema";

export default function SignIn() {
  useTitle("Sign in | Linktree");
  const { user, start } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/dashboard";
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = signInSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    try {
      start((await api.post<Session>("/signin", parsed.data)).data);
    } catch (error) {
      setErrors({ form: errorMessage(error) });
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm px-5 py-12 sm:py-20">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="mt-2 text-muted">
        New here?{" "}
        <Link to="/signup" className="font-semibold text-pine underline underline-offset-4">
          Create your page
        </Link>
      </p>
      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        <Field label="Email" error={errors.email}>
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
        <Field label="Password" error={errors.password}>
          {(props) => (
            <PasswordInput
              {...props}
              autoComplete="current-password"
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
          Sign in
        </Button>
        <p className="text-sm text-muted">
          Forgot your password? Ask an admin of this site for a temporary one.
        </p>
      </form>
    </div>
  );
}
