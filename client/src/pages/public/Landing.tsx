import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { Eye, EyeOff, GripVertical } from "lucide-react";
import LinkIcon from "../../components/LinkIcon";
import PagePreview from "../../components/PagePreview";
import { buttonClass } from "../../components/buttonClass";
import { Badge, Button } from "../../components/ui";
import { useAuth } from "../../context/auth";
import { useTitle } from "../../hooks/useTitle";
import { presets } from "../../theme/theme";
import type { PageData } from "../../types";

const link = (id: number, title: string, url: string, extra = {}) => ({
  id,
  title,
  url,
  description: null,
  is_featured: false,
  collection_id: null,
  ...extra,
});

const example: PageData = {
  username: "mara",
  display_name: "Mara Ellison",
  bio: "Stoneware, mostly blue. I teach on Thursdays.",
  avatar_url: null,
  socials: [
    { platform: "instagram", url: "https://instagram.com" },
    { platform: "youtube", url: "https://youtube.com" },
    { platform: "email", url: "mailto:mara@example.com" },
  ],
  collections: [{ id: 1, name: "Classes" }],
  links: [
    link(1, "Winter kiln sale", "https://example.com", {
      is_featured: true,
      description: "Seconds and test pieces",
    }),
    link(2, "Shop the blue glaze set", "https://example.com"),
    link(3, "Book a Thursday class", "https://example.com", { collection_id: 1 }),
  ],
  notes: [
    {
      id: 1,
      title: "What to bring",
      content: "An apron, a towel, and short nails. Clay and tools are here.",
      is_pinned: false,
      collection_id: 1,
    },
  ],
};

export default function Landing() {
  useTitle("Linktree: links and notes on one page");
  const { user } = useAuth();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const [username, setUsername] = useState("");
  const [picked, setPicked] = useState(1);

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-preview]", { y: 48, opacity: 0, duration: 0.8, ease: "power3.out" });
    });
    return () => media.revert();
  }, []);

  const claim = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/signup?username=${encodeURIComponent(username.trim())}`);
  };

  return (
    <div ref={root}>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-14">
        <div>
          <h1 className="max-w-xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
            Your links and notes, on one page
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            Sort them into collections, choose what the public can see, and share a single
            address.
          </p>
          {user ? (
            <Link to="/dashboard" className={`mt-8 ${buttonClass()}`}>
              Go to dashboard
            </Link>
          ) : (
            <form onSubmit={claim} className="mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center rounded-lg border border-line-strong bg-surface pl-3 focus-within:border-pine focus-within:outline-2 focus-within:outline-pine/25">
                <span className="text-muted">{window.location.host}/</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname"
                  aria-label="Username"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="min-h-11 w-full min-w-0 bg-transparent pr-3 outline-none placeholder:text-muted/80"
                />
              </label>
              <Button type="submit">Create page</Button>
            </form>
          )}
        </div>

        <div data-preview>
          <PagePreview page={example} theme={presets[picked].theme} className="h-140" />
          <div role="group" aria-label="Try a theme" className="mt-6 flex flex-wrap justify-center sm:gap-1">
            {presets.map(({ name, theme }, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={i === picked}
                aria-label={name}
                title={name}
                onClick={() => setPicked(i)}
                className={`flex size-10 items-center justify-center rounded-full border-2 sm:size-11 ${
                  i === picked ? "border-ink" : "border-transparent"
                }`}
              >
                <span
                  className="flex size-8 items-center justify-center rounded-full border border-ink/15"
                  style={{
                    background:
                      theme.background === "gradient"
                        ? `linear-gradient(${theme.gradientFrom}, ${theme.gradientTo})`
                        : theme.backgroundColor,
                  }}
                >
                  <span className="size-3 rounded-full" style={{ background: theme.accent }} />
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-sm text-muted">
            Example page in the {presets[picked].name} theme
          </p>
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

      <section className="bg-pine-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-14 sm:px-8">
          <h2 className="text-3xl font-bold">Put your page together</h2>
          <Link
            to={user ? "/links" : "/signup"}
            className="inline-flex min-h-12 items-center rounded-lg bg-sun px-5 font-semibold text-ink hover:brightness-95"
          >
            {user ? "Add a link" : "Create page"}
          </Link>
        </div>
      </section>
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
