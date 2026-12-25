import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  ExternalLink,
  Flag,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Palette,
  Settings,
  Share2,
  ShieldCheck,
  StickyNote,
  User as UserIcon,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Logo from "../components/Logo";
import ShareDialog from "../components/ShareDialog";
import { buttonClass } from "../components/buttonClass";
import { Avatar, Button, IconButton } from "../components/ui";
import { useAuth, useUser } from "../context/auth";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const dashboardNav: NavItem[] = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/links", label: "Links", icon: Link2 },
  { to: "/notes", label: "Notes", icon: StickyNote },
  { to: "/appearance", label: "Appearance", icon: Palette },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/profile", label: "Profile", icon: UserIcon },
  { to: "/settings", label: "Settings", icon: Settings },
];

const adminNav: NavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/links", label: "Links", icon: Link2 },
  { to: "/admin/reports", label: "Reports", icon: Flag },
  { to: "/admin/activity", label: "Activity", icon: History },
];

interface ShellProps {
  nav: NavItem[];
  /** The admin area is dark green, so it's never mistaken for your own dashboard. */
  dark?: boolean;
  extra?: ReactNode;
}

/** A fixed sidebar on wide screens. On small ones, the same content in a panel that
 *  slides in from the left when the menu button is pressed. */
function Shell({ nav, dark, extra }: ShellProps) {
  const [open, setOpen] = useState(false);
  const bar = dark ? "bg-pine-deep text-white border-pine-deep" : "bg-surface border-line";
  const icon = dark ? "text-white! hover:bg-white/10!" : "text-ink!";

  const logo = (
    <Link to={dark ? "/admin" : "/dashboard"} className="flex items-center gap-2 px-2">
      <Logo />
      {dark && <span className="text-sm text-white/75">Admin</span>}
    </Link>
  );
  const content = <SidebarContent nav={nav} dark={dark} extra={extra} />;

  return (
    <div className="min-h-dvh lg:pl-60">
      <aside
        className={`fixed inset-y-0 left-0 hidden w-60 flex-col overflow-y-auto border-r px-3 py-5 lg:flex ${bar}`}
      >
        <div className="mb-7">{logo}</div>
        {content}
      </aside>

      <header
        className={`sticky top-0 z-20 flex h-16 items-center justify-between border-b px-3 lg:hidden ${bar}`}
      >
        {logo}
        <IconButton
          label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className={`size-11! ${icon}`}
        >
          <Menu className="size-6" />
        </IconButton>
      </header>

      {open && (
        <Drawer className={bar} closeClass={icon} onClose={() => setOpen(false)}>
          {content}
        </Drawer>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
        <Suspense fallback={<div className="min-h-96" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

function SidebarContent({ nav, dark, extra }: ShellProps) {
  const { signOut } = useAuth();
  const user = useUser();
  const idle = dark
    ? "text-white/75 hover:bg-white/10 hover:text-white"
    : "text-muted hover:bg-sunken hover:text-ink";
  const current = dark ? "bg-white/15 text-white" : "bg-pine-soft text-pine-deep";

  return (
    <>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/admin"}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors lg:min-h-10 ${
                isActive ? current : idle
              }`
            }
          >
            <Icon className="size-4.5 shrink-0" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-2 pt-6">
        {extra}
        <div
          className={`flex items-center gap-2.5 border-t pt-4 ${dark ? "border-white/20" : "border-line"}`}
        >
          <Avatar src={user.avatar_url} name={user.username} className="ml-1 size-9 text-sm" />
          <p className="min-w-0 flex-1 truncate text-sm font-medium">@{user.username}</p>
          <IconButton
            label="Sign out"
            onClick={signOut}
            className={dark ? "text-white/75! hover:bg-white/10! hover:text-white!" : ""}
          >
            <LogOut className="size-4.5" />
          </IconButton>
        </div>
      </div>
    </>
  );
}

const DRAWER_MS = 200;

function Drawer({
  className,
  closeClass,
  onClose,
  children,
}: {
  className: string;
  closeClass: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const frame = requestAnimationFrame(() => setShown(true));
    // Rotating or widening the window brings the fixed sidebar back.
    const wide = window.matchMedia("(min-width: 64rem)");
    wide.addEventListener("change", onClose);
    return () => {
      cancelAnimationFrame(frame);
      wide.removeEventListener("change", onClose);
      dialog?.close();
    };
    // Once per opening: the parent only mounts this while the menu is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hide = () => {
    setShown(false);
    setTimeout(onClose, DRAWER_MS);
  };

  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onCancel={(e) => {
        e.preventDefault();
        hide();
      }}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target === ref.current) hide();
        // Following a link or starting an action is done with the menu.
        else if (target.closest("a, button")) onClose();
      }}
      style={{ transitionDuration: `${DRAWER_MS}ms` }}
      className={`fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-72 max-w-[85vw] transition-transform ease-out ${className} ${
        shown ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex min-h-full flex-col px-3 pb-5 pt-2.5">
        <IconButton
          label="Close menu"
          onClick={(e) => {
            e.stopPropagation();
            hide();
          }}
          className={`mb-2 size-11! self-end ${closeClass}`}
        >
          <X className="size-6" />
        </IconButton>
        {children}
      </div>
    </dialog>
  );
}

export function DashboardLayout() {
  const user = useUser();
  const [sharing, setSharing] = useState(false);
  return (
    <>
      <Shell
        nav={dashboardNav}
        extra={
          <div className="flex flex-col gap-2">
            {user.role === "admin" && (
              <Link to="/admin" className={buttonClass("quiet", "sm")}>
                <ShieldCheck className="size-4" /> Admin area
              </Link>
            )}
            <a
              href={`/${user.username}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClass("secondary", "sm")}
            >
              <ExternalLink className="size-4" /> View my page
            </a>
            <Button variant="secondary" size="sm" onClick={() => setSharing(true)}>
              <Share2 className="size-4" /> Share
            </Button>
          </div>
        }
      />
      {sharing && <ShareDialog username={user.username} onClose={() => setSharing(false)} />}
    </>
  );
}

export function AdminLayout() {
  const back = (
    <Link
      to="/dashboard"
      className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
    >
      <ArrowLeft className="size-4.5" /> My dashboard
    </Link>
  );
  return <Shell nav={adminNav} dark extra={back} />;
}
