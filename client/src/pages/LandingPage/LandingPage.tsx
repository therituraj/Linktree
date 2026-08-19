import { useEffect, useRef, useState } from "react";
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
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";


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
  { value: "2.4M+", number: 2.4, suffix: "M+", label: "linktrees claimed" },
  { value: "180K", number: 180, suffix: "K", label: "clicks routed / day" },
  { value: "4.9/5", number: 4.9, suffix: "/5", label: "creator rating" },
];

export default function LandingPage() {
  const [handle, setHandle] = useState("");
  const pageRef = useRef(null);
  gsap.registerPlugin(ScrollTrigger);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Respect users who prefer reduced motion.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-gsap]", { clearProps: "all" });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /*
         * --------------------------------
         * HERO ENTRANCE
         * --------------------------------
         */
        const heroTimeline = gsap.timeline({
          defaults: {
            ease: "power3.out",
          },
        });

        heroTimeline
          .from(".hero-eyebrow", {
            y: 20,
            opacity: 0,
            duration: 0.7,
          })
          .from(
            ".hero-title-line",
            {
              y: 80,
              opacity: 0,
              rotateX: -40,
              stagger: 0.12,
              duration: 1,
            },
            "-=0.35"
          )
          .from(
            ".hero-description",
            {
              y: 30,
              opacity: 0,
              duration: 0.7,
            },
            "-=0.55"
          )
          .from(
            ".hero-form",
            {
              y: 25,
              opacity: 0,
              duration: 0.65,
            },
            "-=0.4"
          )
          .from(
            ".hero-note",
            {
              opacity: 0,
              y: 10,
              duration: 0.4,
            },
            "-=0.3"
          )
          .from(
            ".stat-item",
            {
              y: 30,
              opacity: 0,
              stagger: 0.1,
              duration: 0.5,
            },
            "-=0.15"
          )
          .from(
            ".phone-card",
            {
              scale: 0.75,
              opacity: 0,
              rotateY: -25,
              rotateZ: 5,
              duration: 1.2,
              ease: "back.out(1.5)",
            },
            "-=0.9"
          )
          .from(
            ".prism-ring",
            {
              scale: 0.4,
              opacity: 0,
              stagger: 0.15,
              duration: 1.2,
            },
            "-=1"
          );

        /*
         * --------------------------------
         * PHONE FLOAT
         * --------------------------------
         */
        gsap.to(".phone-card", {
          y: -16,
          rotateZ: -1.5,
          duration: 2.8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });

        /*
         * --------------------------------
         * PRISM ROTATION
         * --------------------------------
         */
        gsap.to(".prism-ring-one", {
          rotation: 360,
          duration: 18,
          ease: "none",
          repeat: -1,
        });

        gsap.to(".prism-ring-two", {
          rotation: -360,
          duration: 26,
          ease: "none",
          repeat: -1,
        });

        /*
         * --------------------------------
         * HERO PARALLAX
         * --------------------------------
         */
        gsap.to(".hero-visual", {
          y: 120,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(".hero-content", {
          y: -60,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "70% top",
            scrub: 1,
          },
        });

        /*
         * --------------------------------
         * MARQUEE / SMOOTH SCROLLING TEXT
         * --------------------------------
         */
        gsap.to(".marquee-track", {
          xPercent: -50,
          duration: 18,
          ease: "none",
          repeat: -1,
        });

        /*
         * --------------------------------
         * FEATURES HEADER
         * --------------------------------
         */
        gsap.from(".features-header > *", {
          y: 60,
          opacity: 0,
          stagger: 0.15,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".features-header",
            start: "top 80%",
          },
        });

        /*
         * --------------------------------
         * FEATURE CARDS
         * --------------------------------
         */
        gsap.from(".feature-card", {
          y: 80,
          opacity: 0,
          scale: 0.94,
          stagger: 0.12,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".features-grid",
            start: "top 78%",
          },
        });

        /*
         * --------------------------------
         * FEATURE CARD ICONS
         * --------------------------------
         */
        gsap.from(".feature-icon", {
          scale: 0,
          rotation: -30,
          stagger: 0.12,
          duration: 0.7,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: ".features-grid",
            start: "top 70%",
          },
        });

        /*
         * --------------------------------
         * STATS COUNT-UP
         * --------------------------------
         */
        document.querySelectorAll(".stat-number").forEach((el) => {
          const target = parseFloat(el.getAttribute("data-value"));

          if (Number.isNaN(target)) {
            console.warn("Missing or invalid data-value:", el);
            return;
          }

          const counter = { value: 0 };

          gsap.to(counter, {
            value: target,
            duration: 1.8,
            delay: 2,
            ease: "power2.out",

            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },

            onUpdate: () => {
              el.textContent = counter.value.toFixed(
                Number.isInteger(target) ? 0 : 1
              );
            },
          });
        });

        /*
         * --------------------------------
         * CTA SECTION
         * --------------------------------
         */
        gsap.from(".cta-box", {
          y: 100,
          opacity: 0,
          scale: 0.96,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".cta-box",
            start: "top 82%",
          },
        });

        gsap.from(".cta-content > *", {
          y: 30,
          opacity: 1,
          stagger: 0.12,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".cta-content",
            start: "top 78%",
          },
        });

        /*
         * --------------------------------
         * CTA PARALLAX GLOW
         * --------------------------------
         */
        gsap.to(".cta-glow", {
          y: -80,
          x: 40,
          ease: "none",
          scrollTrigger: {
            trigger: ".cta-box",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        /*
         * --------------------------------
         * LINK HOVER MICRO-INTERACTION
         * --------------------------------
         */
        document.querySelectorAll(".preview-link").forEach((link) => {
          const icon = link.querySelector(".preview-link-icon");

          const enter = () => {
            gsap.to(link, {
              x: 6,
              duration: 0.3,
              ease: "power2.out",
            });

            gsap.to(icon, {
              rotate: 8,
              scale: 1.08,
              duration: 0.3,
              ease: "back.out(2)",
            });
          };

          const leave = () => {
            gsap.to(link, {
              x: 0,
              duration: 0.3,
              ease: "power2.out",
            });

            gsap.to(icon, {
              rotate: 0,
              scale: 1,
              duration: 0.3,
              ease: "power2.out",
            });
          };

          link.addEventListener("mouseenter", enter);
          link.addEventListener("mouseleave", leave);
        });

        /*
         * --------------------------------
         * REFRESH SCROLLTRIGGER
         * --------------------------------
         */
        ScrollTrigger.refresh();
      });

      return () => mm.revert();
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="overflow-hidden">
      {/* ================= HERO ================= */}

      <section className="hero-section relative mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-24">
        <div className="grid items-center gap-16 md:grid-cols-2">
          <div className="hero-content">
            <span className="hero-eyebrow eyebrow inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
              now with scheduled drops
            </span>

            <h1
              className="mt-6 overflow-hidden font-display text-5xl font-bold leading-[1.05] tracking-tight text-mist md:text-6xl"
              style={{ perspective: "800px" }}
            >
              <span className="hero-title-line inline-block">
                One link.
              </span>
              <br />

              <span className="hero-title-line inline-block">
                <span className="bg-spectrum-linear bg-clip-text text-transparent">
                  Every linktree
                </span>{" "}
                of you.
              </span>
            </h1>

            <p className="hero-description mt-6 max-w-md text-base text-mist-dim md:text-lg">
              Music, merch, videos, socials — put everything you make behind
              a single link, and watch which one your audience actually
              clicks.
            </p>

            <form
              className="hero-form mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="flex flex-1 items-center rounded-xl border border-white/10 bg-white/4 pl-4 focus-within:border-cyan/50">
                <span className="font-mono text-sm text-mist-dim">
                  linktree.to/
                </span>

                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="yourname"
                  className="w-full bg-transparent py-3 pl-1 pr-3 font-mono text-sm text-mist outline-none placeholder:text-mist-dim/50"
                />
              </div>

              <Link
                to="/signup"
                className="btn-primary whitespace-nowrap"
              >
                Claim it
                <ArrowRight className="h-4 w-4" />
              </Link>
            </form>

            <p className="hero-note mt-3 text-xs text-mist-dim">
              Free forever on the Starter plan. No card required.
            </p>

            <div className="mt-12 flex gap-10">
              {stats.map((s) => (
                <div key={s.label} className="stat-item">
                  <div className="font-display text-2xl font-bold text-mist">
                    <span
                      className="stat-number"
                      data-value={s.number}
                    >
                      0
                    </span>
                    {s.suffix}
                  </div>

                  <div className="text-xs text-mist-dim">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* HERO PHONE */}

          <div className="hero-visual relative flex justify-center">
            <div className="prism-ring prism-ring-one left-1/2 top-1/2 h-105 w-105 -translate-x-1/2 -translate-y-1/2" />

            <div className="prism-ring prism-ring-two left-1/2 top-1/2 h-80 w-[320px] -translate-x-1/2 -translate-y-1/2 opacity-40" />

            <div className="phone-card relative w-70 rounded-[2.5rem] border border-white/10 bg-ink/90 p-3 shadow-2xl backdrop-blur-xl">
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

                  <p className="text-xs text-mist-dim">
                    musician · producer
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  {previewLinks.map((l) => (
                    <div
                      key={l.label}
                      className="preview-link glass flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3"
                    >
                      <span
                        className={`preview-link-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-linear-to-br ${l.hue}`}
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

      {/* ================= MARQUEE ================= */}

      <section className="relative overflow-hidden border-y border-white/5 py-8">
        <div className="marquee-track flex w-max items-center whitespace-nowrap">
          <div className="flex items-center gap-10 px-5">
            <span className="font-display text-4xl font-bold text-mist/10 md:text-6xl">
              MAKE • DROP • CREATE • SHARE •
            </span>

            <span className="text-2xl text-cyan/40">✦</span>

            <span className="font-display text-4xl font-bold text-mist/10 md:text-6xl">
              MAKE • DROP • CREATE • SHARE •
            </span>

            <span className="text-2xl text-cyan/40">✦</span>
          </div>

          <div className="flex items-center gap-10 px-5">
            <span className="font-display text-4xl font-bold text-mist/10 md:text-6xl">
              MAKE • DROP • CREATE • SHARE •
            </span>

            <span className="text-2xl text-cyan/40">✦</span>

            <span className="font-display text-4xl font-bold text-mist/10 md:text-6xl">
              MAKE • DROP • CREATE • SHARE •
            </span>

            <span className="text-2xl text-cyan/40">✦</span>
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}

      <section
        id="features"
        className="mx-auto max-w-6xl px-6 py-20"
      >
        <div className="features-header max-w-lg">
          <span className="eyebrow">what linktree gives you</span>

          <h2 className="mt-3 font-display text-3xl font-bold text-mist md:text-4xl">
            A page that keeps up with everything you drop.
          </h2>
        </div>

        <div className="features-grid mt-12 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <div
              key={f.title}
              className="feature-card glass group rounded-2xl p-6 transition-colors hover:bg-white/6"
            >
              <f.icon
                className={`feature-icon h-6 w-6 ${f.accent}`}
              />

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

      {/* ================= CTA ================= */}

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="cta-box prism-border relative overflow-hidden">
          <div className="cta-glow pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-violet/20 blur-3xl" />

          <div className="cta-content relative flex flex-col items-center gap-6 px-8 py-16 text-center md:py-20">
            <h2 className="max-w-lg font-display text-3xl font-bold text-mist md:text-4xl">
              Your links deserve better than a caption.
            </h2>

            <p className="max-w-sm text-sm text-mist-dim">
              Set up your linktree in under two minutes — no design skills
              needed.
            </p>

            <Link to="/signup" className="btn-primary">
              Claim your linktree
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}