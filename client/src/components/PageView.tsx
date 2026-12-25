import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Pin, Search } from "lucide-react";
import { assetUrl } from "../api/client";
import {
  buttonRadius,
  buttonStyle,
  fonts,
  pageStyle,
  type PageTheme,
} from "../theme/theme";
import type { PageData, PublicLink, PublicNote } from "../types";
import { socialPlatforms } from "../utils/linkIcon";
import LinkIcon from "./LinkIcon";

interface PageViewProps {
  page: PageData;
  theme: PageTheme;
  /** Omit for a still preview, where links don't navigate. */
  onOpen?: (link: PublicLink) => void;
  footer?: ReactNode;
  className?: string;
}

const SEARCH_FROM = 8;
const LONG_NOTE = 280;

/** The public page. Also rendered at small size in every preview. */
export default function PageView({ page, theme, onOpen, footer, className = "" }: PageViewProps) {
  const [query, setQuery] = useState("");
  const live = Boolean(onOpen);
  const centered = theme.layout === "center";
  const name = page.display_name || `@${page.username}`;

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = (...texts: (string | null)[]) =>
      !q || texts.some((t) => t?.toLowerCase().includes(q));
    const links = page.links.filter((l) => hit(l.title, l.url, l.description));
    const notes = page.notes.filter((n) => hit(n.title, n.content));
    const known = new Set(page.collections.map((c) => c.id));
    const loose = (id: number | null) => id === null || !known.has(id);

    return [
      {
        id: "top",
        name: "",
        // Featured links lead the page whichever collection they belong to.
        links: [
          ...links.filter((l) => l.is_featured),
          ...links.filter((l) => !l.is_featured && loose(l.collection_id)),
        ],
        notes: [] as PublicNote[],
      },
      ...page.collections.map((c) => ({
        id: String(c.id),
        name: c.name,
        links: links.filter((l) => !l.is_featured && l.collection_id === c.id),
        notes: notes.filter((n) => n.collection_id === c.id),
      })),
      {
        id: "notes",
        name: "Notes",
        links: [] as PublicLink[],
        notes: notes.filter((n) => loose(n.collection_id)),
      },
    ].filter((s) => s.links.length || s.notes.length);
  }, [page, query]);

  const total = page.links.length + page.notes.length;

  return (
    <div
      style={pageStyle(theme)}
      className={`${fonts[theme.font].className} px-5 pb-10 pt-14 ${className}`}
    >
      <div className="mx-auto flex max-w-xl flex-col">
        <header className={`flex flex-col ${centered ? "items-center text-center" : "items-start"}`}>
          {page.avatar_url ? (
            <img src={assetUrl(page.avatar_url)} alt="" className="size-24 rounded-full object-cover" />
          ) : (
            <span
              aria-hidden
              className="flex size-24 items-center justify-center rounded-full text-4xl font-bold"
              style={{ background: theme.textColor, color: theme.background === "gradient" ? theme.gradientFrom : theme.backgroundColor }}
            >
              {(page.display_name || page.username).slice(0, 1).toUpperCase()}
            </span>
          )}
          <h1 className="mt-5 text-2xl font-bold wrap-anywhere">{name}</h1>
          {page.display_name && <p className="mt-0.5 text-sm opacity-80">@{page.username}</p>}
          {page.bio && (
            <p className="mt-3 max-w-md whitespace-pre-line leading-relaxed wrap-anywhere">
              {page.bio}
            </p>
          )}
          {page.socials.length > 0 && (
            <ul
              className={`mt-4 flex flex-wrap gap-1 ${centered ? "justify-center" : "-ml-2.5"}`}
            >
              {page.socials.map((social, i) => {
                const label =
                  socialPlatforms.find((p) => p.key === social.platform)?.label ?? social.platform;
                const icon = <LinkIcon url={social.url} platform={social.platform} />;
                const box = "flex size-10 items-center justify-center rounded-full";
                return (
                  <li key={i}>
                    {live ? (
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer me"
                        aria-label={label}
                        title={label}
                        className={`${box} transition-opacity hover:opacity-60`}
                      >
                        {icon}
                      </a>
                    ) : (
                      <span className={box}>{icon}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </header>

        {live && total >= SEARCH_FROM && (
          <label
            className="mt-7 flex items-center gap-2.5 border-b px-1 opacity-90 focus-within:opacity-100"
            style={{ borderColor: "currentColor" }}
          >
            <Search className="size-4 shrink-0" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search this page"
              aria-label="Search this page"
              className="w-full bg-transparent py-2.5 text-base outline-none placeholder:text-current placeholder:opacity-75"
            />
          </label>
        )}

        {sections.map((section) => (
          <section key={section.id} className="mt-8">
            {section.name && (
              <h2 className={`mb-3 text-lg font-bold wrap-anywhere ${centered ? "text-center" : ""}`}>
                {section.name}
              </h2>
            )}
            <div className="flex flex-col gap-3">
              {section.links.map((link) => (
                <PageLink key={link.id} link={link} theme={theme} onOpen={onOpen} />
              ))}
              {section.notes.map((note) => (
                <PageNote key={note.id} note={note} theme={theme} live={live} />
              ))}
            </div>
          </section>
        ))}

        {sections.length === 0 && (
          <p className="mt-12 text-center text-sm opacity-80">
            {query ? `Nothing here matches "${query}".` : "Nothing has been shared here yet."}
          </p>
        )}

        {footer && <footer className="mt-14">{footer}</footer>}
      </div>
    </div>
  );
}

function PageLink({
  link,
  theme,
  onOpen,
}: {
  link: PublicLink;
  theme: PageTheme;
  onOpen?: (link: PublicLink) => void;
}) {
  // Pills with two lines of text look wrong fully rounded.
  const radius = Math.min(buttonRadius[theme.buttonRadius], link.description ? 28 : 999);
  const style: CSSProperties = { ...buttonStyle(theme), borderRadius: radius };
  const className = `flex items-center gap-3 px-5 ${link.is_featured ? "min-h-20 py-5 text-lg font-bold" : "min-h-14 py-3.5 font-semibold"}`;
  const content = (
    <>
      <LinkIcon url={link.url} className={link.is_featured ? "size-6" : "size-5"} />
      <span className={`min-w-0 flex-1 ${theme.layout === "center" ? "text-center" : ""}`}>
        <span className="block text-balance leading-snug wrap-anywhere">{link.title}</span>
        {link.description && (
          <span className="mt-0.5 block text-sm font-normal leading-snug opacity-85 wrap-anywhere">
            {link.description}
          </span>
        )}
      </span>
      {theme.layout === "center" && (
        <span className={link.is_featured ? "size-6" : "size-5"} aria-hidden />
      )}
    </>
  );

  if (!onOpen) {
    return (
      <div style={style} className={className}>
        {content}
      </div>
    );
  }
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onOpen(link)}
      onAuxClick={(e) => e.button === 1 && onOpen(link)}
      style={{ ...style, outlineColor: theme.textColor }}
      className={`${className} transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0`}
    >
      {content}
    </a>
  );
}

function PageNote({ note, theme, live }: { note: PublicNote; theme: PageTheme; live: boolean }) {
  const [open, setOpen] = useState(false);
  const long = note.content.length > LONG_NOTE || note.content.split("\n").length > 6;
  return (
    <article
      className="px-5 py-4"
      style={{
        borderRadius: Math.min(buttonRadius[theme.buttonRadius], 20),
        background: `color-mix(in srgb, ${theme.textColor} 7%, transparent)`,
      }}
    >
      <h3 className="flex items-start gap-2 font-bold wrap-anywhere">
        {note.is_pinned && <Pin className="mt-1 size-4 shrink-0" aria-label="Pinned" />}
        {note.title}
      </h3>
      <p
        className={`mt-1.5 whitespace-pre-wrap leading-relaxed wrap-anywhere ${long && !open ? "line-clamp-5" : ""}`}
      >
        {live ? <Linkified text={note.content} /> : note.content}
      </p>
      {long && live && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="mt-2 text-sm font-bold underline underline-offset-4"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </article>
  );
}

function Linkified({ text }: { text: string }) {
  // Trailing punctuation belongs to the sentence, not the address.
  return text.split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]'])/g).map((part, i) =>
    i % 2 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="underline underline-offset-2"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}
