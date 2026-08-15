import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Zap, Mail, Lock } from "lucide-react";

export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-[calc(100vh-64px)] md:grid-cols-2">

      <div className="relative hidden items-center justify-center overflow-hidden bg-ink p-12 md:flex">
        <div className="prism-ring left-1/2 top-1/2 h-95 w-95 -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-40" />
        <div className="relative max-w-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-spectrum-linear">
            <Zap className="h-6 w-6 text-void" strokeWidth={2.5} fill="currentColor" />
          </span>
          <h2 className="mt-8 font-display text-3xl font-bold leading-tight text-mist">
            Welcome back to the page that carries everything you make.
          </h2>
          <p className="mt-4 text-sm text-mist-dim">
            "I moved from five different bio links to one linktree. My click
            rate doubled in a week."
          </p>
          <p className="mt-2 font-mono text-xs text-mist-dim">
            — @rae, illustrator
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <span className="eyebrow">log in</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-mist">
            Good to see you.
          </h1>
          <p className="mt-2 text-sm text-mist-dim">
            New here?{" "}
            <Link to="/signup" className="text-cyan hover:underline">
              Claim your linktree
            </Link>
          </p>

          <form className="mt-8 flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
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
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-medium text-mist-dim">
                  Password
                </label>
                <a href="#" className="text-xs text-cyan hover:underline">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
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

            <button type="submit" className="btn-primary mt-2 w-full">
              Log in
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-mist-dim">or continue with</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="btn-ghost py-2.5! text-sm">Google</button>
            <button className="btn-ghost py-2.5! text-sm">Apple</button>
          </div>
        </div>
      </div>
    </div>
  );
}
