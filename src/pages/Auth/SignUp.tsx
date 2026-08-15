import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Zap, Mail, Lock, User, Check } from "lucide-react";

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [handle, setHandle] = useState("");
  const [agreed, setAgreed] = useState(false);

  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");

  return (
    <div className="grid min-h-[calc(100vh-64px)] md:grid-cols-2">

      <div className="flex items-center justify-center px-6 py-16 md:order-1">
        <div className="w-full max-w-sm">
          <span className="eyebrow">create your linktree</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-mist">
            Let's set up your page.
          </h1>
          <p className="mt-2 text-sm text-mist-dim">
            Already have a linktree?{" "}
            <Link to="/signin" className="text-cyan hover:underline">
              Sign In
            </Link>
          </p>

          <form className="mt-8 flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Your linktree handle
              </label>
              <div className="flex items-center rounded-xl border border-white/10 bg-white/4 pl-4 focus-within:border-cyan/50">
                <User className="h-4 w-4 text-mist-dim" />
                <span className="pl-2 font-mono text-sm text-mist-dim">
                  linktree.to/
                </span>
                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="yourname"
                  className="w-full bg-transparent py-3 pr-3 font-mono text-sm text-mist outline-none placeholder:text-mist-dim/50"
                />
              </div>
              {cleanHandle && (
                <p className="mt-1.5 flex items-center gap-1 font-mono text-xs text-cyan">
                  <Check className="h-3 w-3" /> linktree.to/{cleanHandle} is yours
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="At least 8 characters"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mist-dim hover:text-mist"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-mist-dim">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/4 accent-pink"
              />
              I agree to the Terms of Service and Privacy Policy.
            </label>

            <button type="submit" disabled={!agreed} className="btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-40">
              Create my linktree
            </button>
          </form>
        </div>
      </div>

      <div className="relative hidden items-center justify-center overflow-hidden bg-ink p-12 md:order-2 md:flex">
        <div className="prism-ring left-1/2 top-1/2 h-95 w-95 -translate-x-1/2 -translate-y-1/2 animate-spin-slower opacity-40" />
        <div className="relative max-w-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-spectrum-linear">
            <Zap className="h-6 w-6 text-void" strokeWidth={2.5} fill="currentColor" />
          </span>
          <h2 className="mt-8 font-display text-3xl font-bold leading-tight text-mist">
            Your handle is claimed the moment you sign up.
          </h2>
          <p className="mt-4 text-sm text-mist-dim">
            Free forever on Starter. Upgrade any time for custom domains and
            deeper analytics.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-mist-dim">
            {["Unlimited links", "Click analytics", "Custom themes"].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-cyan" /> {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
