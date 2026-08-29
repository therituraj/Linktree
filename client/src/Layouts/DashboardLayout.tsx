import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Zap,
  Link2,
  StickyNote,
  Palette,
  BarChart3,
  Settings,
  ExternalLink,
  LogOut,
} from "lucide-react";

interface DashboardLayoutProps {
  /** Page heading shown in the topbar, e.g. "Your links". */
  title: string;
  /** Small mono subtitle under the heading, e.g. "linktree.to/jaytee". */
  subtitle?: string;
  /** Optional extra controls rendered in the topbar, before "View page". */
  actions?: ReactNode;
  children: ReactNode;
}

const navItems = [
  { label: "Links", icon: Link2, path: "/links" },
  { label: "Notes", icon: StickyNote, path: "/notes" },
  { label: "Appearance", icon: Palette, path: "/appearance" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },
  { label: "Profile", icon: Settings, path: "/profile" },
];

/**
 * Shared shell for every authenticated page (Links, Notes, Appearance,
 * Profile, ...). Keeps navigation, branding, and the "view public page"
 * shortcut identical everywhere instead of duplicating them per page.
 *
 * Usage:
 *   <DashboardLayout title="Your links" subtitle="4 links">
 *     ...page content...
 *   </DashboardLayout>
 */
export default function DashboardLayout({
  title,
  subtitle,
  actions,
  children,
}: DashboardLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  const logout = () => {
    localStorage.removeItem("access_token");
    navigate("/signin", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-void">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/6 bg-ink px-5 py-6 md:flex">
        <Link to="/dashboard" className="flex items-center gap-2 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-spectrum-linear">
            <Zap className="h-4 w-4 text-void" strokeWidth={2.5} fill="currentColor" />
          </span>
          <span className="font-display text-lg font-bold text-mist">linktree</span>
        </Link>

        <nav className="mt-10 flex flex-col gap-1">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/6 text-mist"
                    : "text-mist-dim hover:bg-white/3 hover:text-mist"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={logout}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-mist-dim transition-colors hover:bg-white/3 hover:text-mist"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>

        <div className="mt-auto glass rounded-2xl p-4">
          <p className="font-display text-sm font-semibold text-mist">Upgrade to Pro</p>
          <p className="mt-1 text-xs text-mist-dim">
            Custom domains, deeper analytics, scheduled drops.
          </p>
          <button className="btn-primary mt-3 w-full py-2! text-xs!">Upgrade</button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        <header className="flex items-center justify-between border-b border-white/6 px-6 py-4 md:px-10">
          <div>
            <h1 className="font-display text-xl font-bold text-mist">{title}</h1>
            {subtitle && (
              <p className="mt-0.5 font-mono text-xs text-mist-dim">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {actions}
            <Link
              to={`/${username ?? ""}`}
              target="_blank"
              className="btn-ghost hidden py-2! text-xs! sm:inline-flex"
            >
              View page <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link to="/profile">
              <div className="h-9 w-9 rounded-full bg-spectrum-linear p-0.5">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-xs font-bold text-mist">
                  {username ? username.slice(0, 2).toUpperCase() : "??"}
                </div>
              </div>
            </Link>
          </div>
        </header>

        <div className="px-6 py-8 pb-24 md:px-10 md:pb-8">{children}</div>
      </div>

      {/* Bottom nav (mobile) */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-white/6 bg-ink/95 px-2 py-2 backdrop-blur-xl md:hidden">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 text-[10px] font-medium ${
                active ? "text-mist" : "text-mist-dim"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}