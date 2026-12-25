import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, EyeOff, Mail, ShoppingBag } from "lucide-react";
import { useAuth } from "../context/auth";

const rows = [
  { title: "Shop my work", icon: ShoppingBag, look: "bg-surface text-ink", loose: "-rotate-8 -translate-x-6 -translate-y-3" },
  { title: "Book a session", icon: CalendarDays, look: "bg-sun text-ink", loose: "rotate-6 translate-x-8" },
  { title: "Say hello", icon: Mail, look: "bg-[#cfdde6] text-ink", loose: "-rotate-4 -translate-x-4 translate-y-2" },
  {
    title: "Private: ideas for later",
    icon: EyeOff,
    look: "border-2 border-dashed border-white/70 text-white",
    loose: "rotate-7 translate-x-5 translate-y-5",
  },
];

/** Loose rows line up into a page once the section scrolls into view. */
export default function ClosingCta() {
  const { user } = useAuth();
  const stack = useRef<HTMLDivElement>(null);
  const [together, setTogether] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setTogether(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    if (stack.current) observer.observe(stack.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="overflow-clip bg-pine-deep text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-24">
        <div>
          <h2 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            Put your page together
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/80">
            {user
              ? "Add a link, drag it into place, and it’s on your page."
              : "Pick a username, add your first link, and share one address everywhere."}
          </p>
          <Link
            to={user ? "/links" : "/signup"}
            className="group mt-8 inline-flex min-h-13 items-center gap-2 rounded-lg bg-sun px-6 font-semibold text-ink hover:brightness-95 focus-visible:outline-white"
          >
            {user ? "Add a link" : "Create page"}
            <ArrowRight className="size-4.5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div
          ref={stack}
          aria-hidden
          className="flex w-full max-w-sm lg:mx-auto flex-col gap-3 rounded-3xl bg-pine p-6"
        >
          {rows.map(({ title, icon: Icon, look, loose }, i) => (
            <p
              key={title}
              style={{ transitionDelay: `${200 + i * 110}ms` }}
              className={`flex min-h-13 items-center gap-3 rounded-lg px-4 font-medium transition-[rotate,translate] duration-700 ease-[cubic-bezier(0.2,0.9,0.3,1)] ${look} ${
                together ? "" : loose
              }`}
            >
              <Icon className="size-5 shrink-0" />
              {title}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
