import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Music2,
  ShoppingBag,
  BarChart3,
  Paintbrush,
  MousePointerClick,
  Sparkles,
} from "lucide-react";

const previewLinks = [
  { label: "New single — out now", icon: Music2, hue: "from-violet to-pink" },
  { label: "Behind the scenes", icon: ShoppingBag, hue: "from-pink to-amber" },
  { label: "Latest video essay", icon: ShoppingBag, hue: "from-amber to-cyan" },
  { label: "Shop the merch drop", icon: ShoppingBag, hue: "from-cyan to-violet" },
];

const features = [
  {
    icon: Paintbrush,
    title: "Make it look like you",
    body: "Pick a spectrum, a layout, a font — your linktree should feel like your page, not a template.",
    accent: "text-pink",
  },
  {
    icon: BarChart3,
    title: "See what actually lands",
    body: "Every click, every tap, broken down by link so you know what your audience wants next.",
    accent: "text-cyan",
  },
  {
    icon: MousePointerClick,
    title: "Reorder in a drag",
    body: "Drop your newest drop at the top. Reorder anything in seconds, live on your page.",
    accent: "text-amber",
  },
  {
    icon: Sparkles,
    title: "Built for drops",
    body: "Schedule a link to appear the moment your release goes live — no manual updates.",
    accent: "text-violet",
  },
];

const stats = [
  { value: "2.4M+", label: "linktrees claimed" },
  { value: "180K", label: "clicks routed / day" },
  { value: "4.9/5", label: "creator rating" },
];

export default function LandingPage() {
  const [handle, setHandle] = useState("");

  return (
    <div className="overflow-hidden">
      <section className="relative mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-24">
        <div className="grid items-center gap-16 md:grid-cols-2">
          <div>
            <span className="eyebrow inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              now with scheduled drops
            </span>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight text-mist md:text-6xl">
              One link.
              <br />
              <span className="bg-spectrum-linear bg-clip-text text-transparent">
                Every linktree
              </span>{" "}
              of you.
            </h1>
            <p className="mt-6 max-w-md text-base text-mist-dim md:text-lg">
              Music, merch, videos, socials — put everything you make behind
              a single link, and watch which one your audience actually
              clicks.
            </p>

            <form
              className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="flex flex-1 items-center rounded-xl border border-white/10 bg-white/4 pl-4 focus-within:border-cyan/50">
                <span className="font-mono text-sm text-mist-dim">linktree.to/</span>
                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="yourname"
                  className="w-full bg-transparent py-3 pl-1 pr-3 font-mono text-sm text-mist outline-none placeholder:text-mist-dim/50"
                />
              </div>
              <Link to="/signup" className="btn-primary whitespace-nowrap">
                Claim it <ArrowRight className="h-4 w-4" />
              </Link>
            </form>
            <p className="mt-3 text-xs text-mist-dim">
              Free forever on the Starter plan. No card required.
            </p>

            <div className="mt-12 flex gap-10">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="font-display text-2xl font-bold text-mist">
                    {s.value}
                  </div>
                  <div className="text-xs text-mist-dim">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex justify-center">
            <div className="prism-ring left-1/2 top-1/2 h-105 w-105 -translate-x-1/2 -translate-y-1/2 animate-spin-slow" />
            <div className="prism-ring left-1/2 top-1/2 h-80 w-[320px] -translate-x-1/2 -translate-y-1/2 animate-spin-slower opacity-40" />

            <div className="relative w-70 animate-float rounded-[2.5rem] border border-white/10 bg-ink/90 p-3 shadow-2xl backdrop-blur-xl">
              <div className="rounded-4xl bg-void px-5 pb-6 pt-8">
                <div className="flex flex-col items-center">
                  <div className="h-16 w-16 rounded-full bg-spectrum-linear p-0.5">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-lg font-bold text-mist">
                      JT
                    </div>
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold text-mist">
                    @jaytee
                  </p>
                  <p className="text-xs text-mist-dim">musician · producer</p>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  {previewLinks.map((l) => (
                    <div
                      key={l.label}
                      className="glass flex items-center gap-3 rounded-xl px-4 py-3"
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-linear-to-br ${l.hue}`}
                      >
                        <l.icon className="h-3.5 w-3.5 text-void" />
                      </span>
                      <span className="text-xs font-medium text-mist">
                        {l.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-lg">
          <span className="eyebrow">what linktree gives you</span>
          <h2 className="mt-3 font-display text-3xl font-bold text-mist md:text-4xl">
            A page that keeps up with everything you drop.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <div
              key={f.title}
              className="glass group rounded-2xl p-6 transition-colors hover:bg-white/6"
            >
              <f.icon className={`h-6 w-6 ${f.accent}`} />
              <h3 className="mt-4 font-display text-lg font-semibold text-mist">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-mist-dim">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="prism-border">
          <div className="flex flex-col items-center gap-6 px-8 py-16 text-center md:py-20">
            <h2 className="max-w-lg font-display text-3xl font-bold text-mist md:text-4xl">
              Your links deserve better than a caption.
            </h2>
            <p className="max-w-sm text-sm text-mist-dim">
              Set up your linktree in under two minutes — no design skills
              needed.
            </p>
            <Link to="/signup" className="btn-primary">
              Claim your linktree <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
