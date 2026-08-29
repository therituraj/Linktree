// import { useState } from "react";
// import { Link,useNavigate } from "react-router-dom";
// import { useEffect } from "react";
// import {
//   Zap,
//   Link2,
//   Palette,
//   BarChart3,
//   Settings,
//   Plus,
//   GripVertical,
//   Eye,
//   MousePointerClick,
//   TrendingUp,
//   Music2,
//   ShoppingBag,
//   Trash2,
//   ExternalLink,
//   LogOut,
// } from "lucide-react";

// const nav = [
//   { label: "Links", icon: Link2, active: true },
//   { label: "Appearance", icon: Palette, active: false },
//   { label: "Analytics", icon: BarChart3, active: false },
//   { label: "Settings", icon: Settings, active: false },
// ];

// const stats = [
//   { label: "Profile views", value: "12,480", change: "+18%", icon: Eye, accent: "text-cyan" },
//   { label: "Link clicks", value: "4,932", change: "+9%", icon: MousePointerClick, accent: "text-pink" },
//   { label: "Click rate", value: "39.5%", change: "+3.1%", icon: TrendingUp, accent: "text-amber" },
// ];

// const initialLinks = [
//   { id: 1, label: "New single — out now", url: "open.spotify.com/track/...", icon: Music2, hue: "from-violet to-pink", active: true },
//   { id: 2, label: "Behind the scenes", url: "instagram.com/jaytee", icon: ShoppingBag, hue: "from-pink to-amber", active: true },
//   { id: 3, label: "Latest video essay", url: "youtube.com/@jaytee", icon: ShoppingBag, hue: "from-amber to-cyan", active: true },
//   { id: 4, label: "Shop the merch drop", url: "shop.jaytee.com", icon: ShoppingBag, hue: "from-cyan to-violet", active: false },
// ];

// export default function Dashboard() {
//   const [links, setLinks] = useState(initialLinks);
//   const username = localStorage.getItem('username')

//   const navigate = useNavigate();

//   useEffect(() => {
//     const token = localStorage.getItem("access_token");

//     if (!token) {
//       navigate("/signin", { replace: true });
//     }
//   }, [navigate]);

//   const logout = () => {
//     localStorage.removeItem("access_token");
//     navigate("/signin", { replace: true });
//   };


//   const toggleLink = (id: number) =>
//     setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));

//   const removeLink = (id: number) =>
//     setLinks((prev) => prev.filter((l) => l.id !== id));

//   return (
//     <div className="flex min-h-screen bg-void">
//       {/* Sidebar */}
//       <aside className="hidden w-64 shrink-0 flex-col border-r border-white/6 bg-ink px-5 py-6 md:flex">
//         <Link to="/" className="flex items-center gap-2 px-2">
//           <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-spectrum-linear">
//             <Zap className="h-4 w-4 text-void" strokeWidth={2.5} fill="currentColor" />
//           </span>
//           <span className="font-display text-lg font-bold text-mist">linktree</span>
//         </Link>

//         <nav className="mt-10 flex flex-col gap-1">
//           {nav.map((item) => (
//             <button
//               key={item.label}
//               className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
//                 item.active
//                   ? "bg-white/6 text-mist"
//                   : "text-mist-dim hover:bg-white/3 hover:text-mist"
//               }`}
//             >
//               <item.icon className="h-4 w-4" />
//               {item.label}
//             </button>
//           ))}

//           <button
//               className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors 
//                 text-mist-dim hover:bg-white/3 hover:text-mist`}
//                 onClick={logout}
//             >
//               <LogOut className="h-4 w-4" />
//               Logout
//             </button>
//         </nav>

//         <div className="mt-auto glass rounded-2xl p-4">
//           <p className="font-display text-sm font-semibold text-mist">
//             Upgrade to Pro
//           </p>
//           <p className="mt-1 text-xs text-mist-dim">
//             Custom domains, deeper analytics, scheduled drops.
//           </p>
//           <button className="btn-primary mt-3 w-full py-2! text-xs!">
//             Upgrade
//           </button>
//         </div>
//       </aside>

//       {/* Main */}
//       <div className="flex-1 overflow-y-auto">
//         {/* Top bar */}
//         <header className="flex items-center justify-between border-b border-white/6 px-6 py-4 md:px-10">
//           <div>
//             <h1 className="font-display text-xl font-bold text-mist">
//               Your links
//             </h1>
//             <p className="mt-0.5 font-mono text-xs text-mist-dim">
//               linktree.to/jaytee
//             </p>
//           </div>
//           <div className="flex items-center gap-3">
//             <Link
//               to={`/${username}`}
//               target="_blank"
//               className="btn-ghost hidden py-2! text-xs! sm:inline-flex"
//             >
//               View page <ExternalLink className="h-3.5 w-3.5" />
//             </Link>
//             <Link to={"/profile"}>
//             <div className="h-9 w-9 rounded-full bg-spectrum-linear p-2!">
//               <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-xs font-bold text-mist">
//                 JT
//               </div>
//             </div>
//             </Link>
//           </div>
//         </header>

//         <div className="grid gap-8 px-6 py-8 md:px-10 lg:grid-cols-[1fr_320px]">
//           {/* Left: stats + link editor */}
//           <div>
//             {/* Stats */}
//             <div className="grid gap-4 sm:grid-cols-3">
//               {stats.map((s) => (
//                 <div key={s.label} className="glass rounded-2xl p-5">
//                   <div className="flex items-center justify-between">
//                     <s.icon className={`h-4 w-4 ${s.accent}`} />
//                     <span className="font-mono text-xs text-cyan">{s.change}</span>
//                   </div>
//                   <p className="mt-4 font-display text-2xl font-bold text-mist">
//                     {s.value}
//                   </p>
//                   <p className="text-xs text-mist-dim">{s.label}</p>
//                 </div>
//               ))}
//             </div>

//             {/* Add link */}
//             <button className="btn-primary mt-8 w-full sm:w-auto">
//               <Plus className="h-4 w-4" /> Add a link
//             </button>

//             {/* Link list */}
//             <div className="mt-6 flex flex-col gap-3">
//               {links.map((l) => (
//                 <div
//                   key={l.id}
//                   className={`glass flex items-center gap-3 rounded-2xl p-4 transition-opacity ${
//                     l.active ? "" : "opacity-50"
//                   }`}
//                 >
//                   <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-mist-dim" />
//                   <span
//                     className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br ${l.hue}`}
//                   >
//                     <l.icon className="h-4 w-4 text-void" />
//                   </span>
//                   <div className="min-w-0 flex-1">
//                     <p className="truncate text-sm font-medium text-mist">
//                       {l.label}
//                     </p>
//                     <p className="truncate font-mono text-xs text-mist-dim">
//                       {l.url}
//                     </p>
//                   </div>

//                   {/* Toggle */}
//                   <button
//                     onClick={() => toggleLink(l.id)}
//                     aria-label={l.active ? "Deactivate link" : "Activate link"}
//                     className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
//                       l.active ? "bg-spectrum-linear" : "bg-white/10"
//                     }`}
//                   >
//                     <span
//                       className={`absolute top-0.5 h-5 w-5 rounded-full bg-void transition-transform ${
//                         l.active ? "translate-x-5" : "translate-x-0.5"
//                       }`}
//                     />
//                   </button>

//                   <button
//                     onClick={() => removeLink(l.id)}
//                     aria-label="Delete link"
//                     className="shrink-0 text-mist-dim transition-colors hover:text-pink"
//                   >
//                     <Trash2 className="h-4 w-4" />
//                   </button>
//                 </div>
//               ))}

//               {links.length === 0 && (
//                 <div className="glass rounded-2xl p-10 text-center">
//                   <p className="text-sm text-mist-dim">
//                     No links yet. Add your first one above.
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Right: live preview */}
//           <div className="lg:sticky lg:top-8 lg:self-start">
//             <p className="eyebrow mb-4">live preview</p>
//             <div className="relative flex justify-center">
//               <div className="prism-ring left-1/2 top-1/2 h-70 w-70 -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-30" />
//               <div className="relative w-60 rounded-[2.2rem] border border-white/10 bg-ink/90 p-2.5 shadow-2xl backdrop-blur-xl">
//                 <div className="rounded-[1.8rem] bg-void px-4 pb-5 pt-6">
//                   <div className="flex flex-col items-center">
//                     <div className="h-14 w-14 rounded-full bg-spectrum-linear p-0.2">
//                       <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-mist">
//                         JT
//                       </div>
//                     </div>
//                     <p className="mt-2 font-display text-sm font-semibold text-mist">
//                       @jaytee
//                     </p>
//                   </div>
//                   <div className="mt-5 flex flex-col gap-2.5">
//                     {links
//                       .filter((l) => l.active)
//                       .map((l) => (
//                         <div
//                           key={l.id}
//                           className="glass flex items-center gap-2.5 rounded-lg px-3 py-2.5"
//                         >
//                           <span
//                             className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-linear-to-br ${l.hue}`}
//                           >
//                             <l.icon className="h-3 w-3 text-void" />
//                           </span>
//                           <span className="truncate text-[11px] font-medium text-mist">
//                             {l.label}
//                           </span>
//                         </div>
//                       ))}
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/AxiosInstance";
import DashboardLayout from "../../Layouts/DashboardLayout";
import PhoneMockup from "../../components/PhoneMockup";
import {
  Plus,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Eye,
  MousePointerClick,
  TrendingUp,
  Music2,
  ShoppingBag,
  Link2,
  Trash2,
  Loader2,
} from "lucide-react";

interface LinkItem {
  id: number | string;
  title: string;
  url: string;
  is_public: boolean;
}

// Static for now — wire these up to a real /analytics endpoint when it's ready.
const stats = [
  { label: "Profile views", value: "12,480", change: "+18%", icon: Eye, accent: "text-cyan" },
  { label: "Link clicks", value: "4,932", change: "+9%", icon: MousePointerClick, accent: "text-pink" },
  { label: "Click rate", value: "39.5%", change: "+3.1%", icon: TrendingUp, accent: "text-amber" },
];

// Links don't carry an icon/color from the backend, so we derive a
// consistent, rotating look from position — purely presentational.
const ICONS = [Music2, ShoppingBag, Link2];
const HUES = ["from-violet to-pink", "from-pink to-amber", "from-amber to-cyan", "from-cyan to-violet"];
const visualFor = (index: number) => ({
  Icon: ICONS[index % ICONS.length],
  hue: HUES[index % HUES.length],
});

const Dashboard = () => {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const username = localStorage.getItem("username") ?? "";

  // Keeps the latest links array available inside drag handlers without
  // re-binding them on every reorder.
  const linksRef = useRef<LinkItem[]>([]);
  useEffect(() => {
    linksRef.current = links;
  }, [links]);

  const dragIndex = useRef<number | null>(null);
  const [draggingId, setDraggingId] = useState<string | number | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/links");
        setLinks(res.data ?? []);
      } catch {
        setError("Couldn't load your links.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Persists the current order. Adjust the endpoint/payload shape to match
  // your backend — this assumes it accepts an ordered list of link ids.
  const persistOrder = async (ordered: LinkItem[]) => {
    try {
      await api.put("/links/reorder", { order: ordered.map((l) => l.id) });
    } catch {
      setError("Order changed here, but couldn't be saved. Try again.");
    }
  };

  const reorder = (from: number, to: number) => {
    setLinks((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  // --- Drag and drop (desktop) ---
  const handleDragStart = (index: number, id: string | number) => {
    dragIndex.current = index;
    setDraggingId(id);
  };

  const handleDragEnter = (index: number) => {
    if (dragIndex.current === null || dragIndex.current === index) return;
    reorder(dragIndex.current, index);
    dragIndex.current = index;
  };

  const handleDragEnd = () => {
    dragIndex.current = null;
    setDraggingId(null);
    persistOrder(linksRef.current);
  };

  // --- Up/down buttons (touch + keyboard fallback) ---
  const moveLink = (index: number, direction: -1 | 1) => {
    reorder(index, index + direction);
    // linksRef updates via the effect above before this fires on the next tick,
    // so read the freshly-computed order directly.
    setLinks((prev) => {
      persistOrder(prev);
      return prev;
    });
  };

  const toggleLink = async (link: LinkItem) => {
    const updated = { ...link, is_public: !link.is_public };
    setLinks((prev) => prev.map((l) => (l.id === link.id ? updated : l)));
    try {
      await api.put(`/links/${link.id}`, { is_public: updated.is_public });
    } catch {
      setLinks((prev) => prev.map((l) => (l.id === link.id ? link : l)));
      setError("Couldn't update that link.");
    }
  };

  const removeLink = async (id: string | number) => {
    const prev = links;
    setLinks((p) => p.filter((l) => l.id !== id));
    try {
      await api.delete(`/links/${id}`);
    } catch {
      setLinks(prev);
      setError("Couldn't delete that link.");
    }
  };

  return (
    <DashboardLayout title="Your links" subtitle={username ? `linktree.to/${username}` : undefined}>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Left: stats + link editor */}
        <div>
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="glass rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <s.icon className={`h-4 w-4 ${s.accent}`} />
                  <span className="font-mono text-xs text-cyan">{s.change}</span>
                </div>
                <p className="mt-4 font-display text-2xl font-bold text-mist">{s.value}</p>
                <p className="text-xs text-mist-dim">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Add link — full create form lives on the Links page */}
          <Link to="/links" className="btn-primary mt-8 inline-flex w-full sm:w-auto">
            <Plus className="h-4 w-4" /> Add a link
          </Link>

          {error && <p className="mt-3 text-xs text-pink">{error}</p>}

          {/* Link list */}
          <div className="mt-6 flex flex-col gap-3">
            {loading && (
              <div className="flex items-center gap-2 text-sm text-mist-dim">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading links...
              </div>
            )}

            {!loading &&
              links.map((l, index) => {
                const { Icon, hue } = visualFor(index);
                return (
                  <div
                    key={l.id}
                    draggable
                    onDragStart={() => handleDragStart(index, l.id)}
                    onDragEnter={() => handleDragEnter(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                    className={`glass flex items-center gap-3 rounded-2xl p-4 transition-opacity ${
                      l.is_public ? "" : "opacity-50"
                    } ${draggingId === l.id ? "opacity-40" : ""}`}
                  >
                    {/* Drag handle (desktop) */}
                    <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-mist-dim active:cursor-grabbing" />

                    {/* Reorder buttons (touch + keyboard) */}
                    <div className="flex shrink-0 flex-col">
                      <button
                        onClick={() => moveLink(index, -1)}
                        disabled={index === 0}
                        aria-label="Move up"
                        className="text-mist-dim transition-colors hover:text-mist disabled:opacity-25"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => moveLink(index, 1)}
                        disabled={index === links.length - 1}
                        aria-label="Move down"
                        className="text-mist-dim transition-colors hover:text-mist disabled:opacity-25"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br ${hue}`}
                    >
                      <Icon className="h-4 w-4 text-void" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-mist">{l.title}</p>
                      <p className="truncate font-mono text-xs text-mist-dim">{l.url}</p>
                    </div>

                    {/* Toggle */}
                    <button
                      onClick={() => toggleLink(l)}
                      aria-label={l.is_public ? "Deactivate link" : "Activate link"}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                        l.is_public ? "bg-spectrum-linear" : "bg-white/10"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-void transition-transform ${
                          l.is_public ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>

                    <button
                      onClick={() => removeLink(l.id)}
                      aria-label="Delete link"
                      className="shrink-0 text-mist-dim transition-colors hover:text-pink"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}

            {!loading && links.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center">
                <p className="text-sm text-mist-dim">No links yet. Add your first one above.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: live preview, order updates instantly while dragging */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <p className="eyebrow mb-4">live preview</p>
          <div className="h-[calc(100vh-11rem)] min-h-[520px]">
            <PhoneMockup>
              <div className="flex flex-col items-center">
                <div className="h-14 w-14 rounded-full bg-spectrum-linear p-0.5">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-mist">
                    {username ? username.slice(0, 2).toUpperCase() : "??"}
                  </div>
                </div>
                <p className="mt-2 font-display text-sm font-semibold text-mist">@{username}</p>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                {links
                  .filter((l) => l.is_public)
                  .map((l, index) => {
                    const { Icon, hue } = visualFor(index);
                    return (
                      <div
                        key={l.id}
                        className="glass flex items-center gap-2.5 rounded-lg px-3 py-2.5 transition-transform"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-linear-to-br ${hue}`}
                        >
                          <Icon className="h-3 w-3 text-void" />
                        </span>
                        <span className="truncate text-[11px] font-medium text-mist">{l.title}</span>
                      </div>
                    );
                  })}

                {links.filter((l) => l.is_public).length === 0 && (
                  <p className="mt-4 text-center text-[11px] text-mist-dim">No public links yet.</p>
                )}
              </div>
            </PhoneMockup>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;