import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, Zap } from "lucide-react";

const navItems = [
  { label: "Features", href: "/#features" },
  { label: "Templates", href: "/#templates" },
  { label: "Pricing", href: "/#pricing" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/6 bg-void/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-2">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-spectrum-linear">
            <Zap className="h-4 w-4 text-void" strokeWidth={2.5} fill="currentColor" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-mist">
            linktree
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-body text-sm text-mist-dim transition-colors hover:text-mist"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <NavLink
            to="/signin"
            className="font-body text-sm text-mist-dim transition-colors hover:text-mist"
          >
            Sign in
          </NavLink>
          <NavLink to="/signup" className="btn-primary px-5! py-2.5! text-sm!">
            Claim your linktree
          </NavLink>
        </div>

        {/* Mobile toggle */}
        <button
          className="text-mist md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/6 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="font-body text-sm text-mist-dim"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-3 border-t border-white/6 pt-4">
              <NavLink to="/signin" onClick={() => setOpen(false)} className="btn-ghost">
                Sign in
              </NavLink>
              <NavLink to="/signup" onClick={() => setOpen(false)} className="btn-primary">
                Claim your linktree
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
