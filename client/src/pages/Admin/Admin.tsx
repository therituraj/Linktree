import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import api from "../../api/AxiosInstance";
import {
  Zap,
  Link2,
  Palette,
  BarChart3,
  Settings,
  Eye,
  MousePointerClick,
  TrendingUp,
  Music2,
  ShoppingBag,
  ExternalLink,
  LogOut,
} from "lucide-react";

const nav = [
  { label: "Links", icon: Link2, active: true },
  { label: "Appearance", icon: Palette, active: false },
  { label: "Analytics", icon: BarChart3, active: false },
  { label: "Settings", icon: Settings, active: false },
];

const stats = [
  { label: "Profile views", value: "12,480", change: "+18%", icon: Eye, accent: "text-cyan" },
  { label: "Link clicks", value: "4,932", change: "+9%", icon: MousePointerClick, accent: "text-pink" },
  { label: "Click rate", value: "39.5%", change: "+3.1%", icon: TrendingUp, accent: "text-amber" },
  { label: "Total User", value: "39.5%", change: "+3.1%", icon: TrendingUp, accent: "text-green" },
];

export default function Dashboard() {
  const [userData, setUserData] = useState([])

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/signin", { replace: true });
    }
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("access_token");
    navigate("/signin", { replace: true });
  };

  useEffect(() => {
    const fetchUserData = async () => {
      const res = await api.get('/user')
      console.log(res.data.users)
      setUserData(res.data.users)

    }
    fetchUserData()
  }, [])


  return (
    <div className="flex min-h-screen bg-void">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/6 bg-ink px-5 py-6 md:flex">
        <Link to="/" className="flex items-center gap-2 px-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-spectrum-linear">
            <Zap className="h-4 w-4 text-void" strokeWidth={2.5} fill="currentColor" />
          </span>
          <span className="font-display text-lg font-bold text-mist">Admin</span>
        </Link>

        <nav className="mt-10 flex flex-col gap-1">
          {nav.map((item) => (
            <button
              key={item.label}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${item.active
                  ? "bg-white/6 text-mist"
                  : "text-mist-dim hover:bg-white/3 hover:text-mist"
                }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}

          <button
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors 
                text-mist-dim hover:bg-white/3 hover:text-mist`}
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </nav>

        <div className="mt-auto glass rounded-2xl p-4">
          <p className="font-display text-sm font-semibold text-mist">
            Upgrade to Pro
          </p>
          <p className="mt-1 text-xs text-mist-dim">
            Custom domains, deeper analytics, scheduled drops.
          </p>
          <button className="btn-primary mt-3 w-full py-2! text-xs!">
            Upgrade
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-white/6 px-6 py-4 md:px-10">
          <div>
            <h1 className="font-display text-xl font-bold text-mist">
              Your links
            </h1>
            <p className="mt-0.5 font-mono text-xs text-mist-dim">
              linktree.to/jaytee
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="#"
              className="btn-ghost hidden py-2! text-xs! sm:inline-flex"
            >
              View page <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <div className="h-9 w-9 rounded-full bg-spectrum-linear p-2!">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-xs font-bold text-mist">
                JT
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-8 px-6 py-8 md:px-10 ">
          {/* Left: stats + link editor */}

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <s.icon className={`h-4 w-4 ${s.accent}`} />
                  <span className="font-mono text-xs text-cyan">{s.change}</span>
                </div>
                <p className="mt-4 font-display text-2xl font-bold text-mist">
                  {s.value}
                </p>
                <p className="text-xs text-mist-dim">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="glass rounded-2xl px-4 py-8 text-gray-100">
            <div className="mx-auto max-w-7xl">

              <h1 className="mb-8 text-3xl font-bold text-white">
                Users
              </h1>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {userData.map((user) => (
                  <div
                    key={user.id}
                    className="
            overflow-hidden rounded-2xl
            border border-gray-800
            bg-gray-900
            shadow-lg shadow-black/20
            transition-all duration-300
            hover:-translate-y-1
            hover:border-gray-700
            hover:shadow-2xl hover:shadow-black/40
          "
                  >
                    <div className="border-b border-gray-800 bg-gray-900 px-5 py-5">
                      <div className="flex items-center gap-4">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-lg font-bold text-indigo-400">
                          {user.username?.charAt(0)?.toUpperCase() ||
                            user.email?.charAt(0)?.toUpperCase() ||
                            "U"}
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate font-semibold text-white">
                            @{user.username || "unknown"}
                          </h2>

                          <p className="truncate text-sm text-gray-400">
                            {user.email}
                          </p>
                        </div>

                        <span className="ml-auto rounded-full bg-gray-800 px-2.5 py-1 text-xs text-gray-300">
                          #{user.id}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4 p-5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        User Details
                      </h3>

                      <div className="flex justify-between gap-4">
                        <span className="text-sm text-gray-500">ID</span>
                        <span className="text-sm font-medium text-gray-200">
                          {user.id}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-sm text-gray-500">Username</span>
                        <span className="break-all text-right text-sm text-gray-200">
                          @{user.username || "N/A"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-sm text-gray-500">Email</span>
                        <span className="max-w-[65%] break-all text-right text-sm text-gray-200">
                          {user.email}
                        </span>
                      </div>

                      {user.created_at && (
                        <div className="flex justify-between gap-4">
                          <span className="text-sm text-gray-500">Created</span>
                          <span className="text-sm text-gray-200">
                            {new Date(user.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-800 px-5 py-4">
                      <span className="flex items-center gap-2 text-xs font-medium text-green-400">
                        <span className="h-2 w-2 rounded-full bg-green-500" />
                        Active
                      </span>

                      <span className="text-xs text-gray-600">
                        User #{user.id}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
