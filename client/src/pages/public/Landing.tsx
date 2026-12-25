import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { Eye, EyeOff, GripVertical } from "lucide-react";
import ClosingCta from "../../components/ClosingCta";
import Footer from "../../components/Footer";
import HeroCards from "../../components/HeroCards";
import LinkIcon from "../../components/LinkIcon";
import { buttonClass } from "../../components/buttonClass";
import { Badge, Button } from "../../components/ui";
import { useAuth } from "../../context/auth";
import { useTitle } from "../../hooks/useTitle";

export default function Landing() {
  useTitle("Linktree: links and notes on one page");
  const { user } = useAuth();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const [username, setUsername] = useState("");

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-card]", {
        y: 64,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "all",
      });
    });
    return () => media.revert();
  }, []);

  const claim = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/signup?username=${encodeURIComponent(username.trim())}`);
  };

  return (
    <div ref={root}>
      <section className="overflow-x-clip pb-20 pt-10 sm:pb-24 lg:pt-14">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            One link for all of you
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
            Put your links and notes on one page. Show the world what you like and keep the rest
            private.
          </p>
          {user ? (
            <Link to="/dashboard" className={`mt-8 ${buttonClass()}`}>
              Go to dashboard
            </Link>
          ) : (
            <form
              onSubmit={claim}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-line-strong bg-surface p-2 focus-within:border-pine focus-within:outline-2 focus-within:outline-pine/25 sm:flex-row"
            >
              <label className="flex min-w-0 flex-1 items-center pl-3 sm:pl-4">
                <span className="max-w-[60%] shrink-0 truncate text-muted">{window.location.host}/</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname"
                  aria-label="Username"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={30}
                  className="min-h-12 w-full min-w-0 bg-transparent pr-3 outline-none placeholder:text-muted/80"
                />
              </label>
              <Button type="submit" className="min-h-12 px-8 text-base">
                Claim your page
              </Button>
            </form>
          )}
        </div>
        <div className="mt-14">
          <HeroCards username={username.trim()} />
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-6xl divide-y divide-line px-5 sm:px-8">
          <Feature
            title="Arrange links the way people look for them"
            body="Drag links into order and group them into collections. Give one top billing, or set dates for it to appear and disappear by itself."
          >
            <ul className="flex flex-col gap-2" aria-hidden>
              {[
                ["https://spotify.com", "New record", <Badge key="b" tone="good">Featured</Badge>],
                ["https://youtube.com", "Live session", null],
                ["https://example.com", "Tour tickets", <Badge key="b" tone="warn">From 1 March</Badge>],
              ].map(([url, title, badge]) => (
                <li
                  key={title as string}
                  className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3.5"
                >
                  <GripVertical className="size-4 text-line-strong" />
                  <LinkIcon url={url as string} />
                  <span className="flex-1 font-medium">{title}</span>
                  {badge}
                </li>
              ))}
            </ul>
          </Feature>
          <Feature
            title="Keep notes to yourself, or don't"
            body="Every note starts private. Publish the ones that help your visitors and keep the drafts in the same place."
          >
            <div className="grid gap-3 sm:grid-cols-2" aria-hidden>
              <div className="rounded-lg border border-line bg-surface p-4">
                <Badge>
                  <EyeOff className="size-3" /> Private
                </Badge>
                <p className="mt-3 font-semibold">Set list ideas</p>
                <p className="mt-1 text-sm text-muted">Open slow. Save the loud one for last.</p>
              </div>
              <div className="rounded-lg border border-line bg-surface p-4">
                <Badge tone="good">
                  <Eye className="size-3" /> On your page
                </Badge>
                <p className="mt-3 font-semibold">Booking</p>
                <p className="mt-1 text-sm text-muted">Send dates and venue size by email.</p>
              </div>
            </div>
          </Feature>
          <Feature
            title="Know what gets opened"
            body="See views, clicks, where visitors came from and which links they chose. Visitors aren't tracked between days, and their IP addresses are never stored."
          >
            <ul className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5" aria-hidden>
              {[
                ["New record", 100],
                ["Tour tickets", 62],
                ["Live session", 28],
              ].map(([title, width]) => (
                <li key={title}>
                  <p className="mb-1.5 text-sm">{title}</p>
                  <div className="h-2 rounded-r bg-clicks" style={{ width: `${width}%` }} />
                </li>
              ))}
            </ul>
          </Feature>
        </div>
      </section>

      <ClosingCta />
      <Footer />
    </div>
  );
}

function Feature({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-8 py-14 lg:grid-cols-2 lg:gap-20">
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        <p className="mt-3 max-w-md leading-relaxed text-muted">{body}</p>
      </div>
      <div className="rounded-xl bg-paper p-5 sm:p-8">{children}</div>
    </div>
  );
}
