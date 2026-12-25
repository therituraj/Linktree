import type { ReactNode } from "react";
import {
  BookOpen,
  CalendarDays,
  EyeOff,
  Flame,
  MessageCircle,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import { brandPaths } from "../utils/brandPaths";

type Card = {
  name: string;
  role: string;
  portrait: ReactNode;
  links: { title: string; icon: LucideIcon | "spotify" }[];
  secret: string;
  place: string;
  card: string;
  row: string;
};

const cards: Card[] = [
  {
    name: "Mara",
    role: "Potter",
    portrait: (
      <>
        <rect width="80" height="80" fill="#f4c542" />
        <path d="M10 84c0-17 12-24 30-24s30 7 30 24z" fill="#f4f6f3" />
        <path d="M33 50h14v11a7 7 0 0 1-14 0z" fill="#8f5a3a" />
        <ellipse cx="40" cy="39" rx="14" ry="17" fill="#ad7049" />
        <path d="M25 37c-3-14 4-22 16-22 11 0 17 8 14 22-2-5-4-8-6-10-7 2-14 2-19 0-2 2-4 5-5 10z" fill="#1d1a18" />
        <path d="M22 40a18 20 0 0 1 36 0" fill="none" stroke="#12362a" strokeWidth="3.5" />
        <rect x="18" y="36" width="8" height="14" rx="4" fill="#12362a" />
        <rect x="54" y="36" width="8" height="14" rx="4" fill="#12362a" />
        <Face />
      </>
    ),
    links: [
      { title: "Winter kiln sale", icon: Flame },
      { title: "Book a Thursday class", icon: CalendarDays },
    ],
    secret: "glaze recipes",
    place: "hidden lg:block",
    card: "bg-[#cfdde6] text-[#142c47] -rotate-5",
    row: "rounded-lg",
  },
  {
    name: "Dev",
    role: "Musician",
    portrait: (
      
      <>
        <rect width="80" height="80" fill="#f3e3d3" />
        <circle cx="40" cy="12" r="9" fill="#7a3b22" />
        <path d="M20 40c0-16 8-25 20-25s20 9 20 25v8H20z" fill="#7a3b22" />
        <path d="M10 84c0-17 12-24 30-24s30 7 30 24z" fill="#2f5f8a" />
        <path d="M33 50h14v11a7 7 0 0 1-14 0z" fill="#dda27e" />
        <ellipse cx="40" cy="39" rx="14" ry="17" fill="#efb995" />
        <path d="M25 37c2-11 8-15 16-15 8 1 13 6 14 15-9-1-14-4-17-9-2 5-7 8-13 9z" fill="#7a3b22" />
        <Face />
      </>
    ),
    links: [
      { title: "Listen to the new single", icon: "spotify" },
      { title: "Tour dates", icon: Ticket },
    ],
    secret: "lyric drafts",
    place: "lg:mt-10",
    card: "bg-pine text-white",
    row: "rounded-lg",
  },
  {
    name: "Asha",
    role: "Teacher",
    portrait: (
      <>
        <rect width="80" height="80" fill="#e0ebe4" />
        <path d="M19 66V38c0-16 9-24 21-24s21 8 21 24v28z" fill="#241a17" />
        <path d="M10 84c0-17 12-24 30-24s30 7 30 24z" fill="#ab3324" />
        <path d="M33 50h14v11a7 7 0 0 1-14 0z" fill="#a9683f" />
        <ellipse cx="40" cy="39" rx="14" ry="17" fill="#c68454" />
        <path d="M25 38c0-11 6-17 15-17s15 6 15 17c-7-2-12-7-15-14-3 7-8 12-15 14z" fill="#241a17" />
        <Face />
        <g fill="none" stroke="#241a17" strokeWidth="1.5">
          <circle cx="34" cy="40" r="5" />
          <circle cx="46" cy="40" r="5" />
          <path d="M39 40h2" />
        </g>
      </>
    ),
    links: [
      { title: "This week’s reading", icon: BookOpen },
      { title: "Ask for office hours", icon: MessageCircle },
    ],
    secret: "lesson ideas",
    place: "hidden lg:block",
    card: "bg-sun text-[#2b2108] rotate-5",
    row: "border-b-3 border-[#2b2108]",
  },
];

function Face() {
  return (
    <>
      <circle cx="34" cy="40" r="1.6" fill="#1d1a18" />
      <circle cx="46" cy="40" r="1.6" fill="#1d1a18" />
      <path d="M35 47.5q5 4 10 0" fill="none" stroke="#1d1a18" strokeWidth="1.6" strokeLinecap="round" />
    </>
  );
}

function RowIcon({ icon: Icon }: { icon: LucideIcon | "spotify" }) {
  if (Icon !== "spotify") return <Icon className="size-4.5 shrink-0" />;
  return (
    <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" fill="currentColor">
      <path d={brandPaths.spotify.path} />
    </svg>
  );
}

/**
 * Three sample pages, or only the middle one on smaller screens.
 * The middle one takes on the username as it is typed.
 */
export default function HeroCards({ username }: { username: string }) {
  return (
    <div aria-hidden className="flex items-start justify-center gap-8 px-5">
      {cards.map(({ name, role, portrait, links, secret, place, card, row }, i) => {
        const yours = i === 1 && username !== "";
        return (
          <div key={name} data-card className={`w-full max-w-80 lg:w-72 ${place}`}>
            <div
              className={`rounded-3xl p-6 text-center transition-[rotate,translate] duration-300 ease-out hover:-translate-y-2 hover:rotate-0 ${card}`}
            >
              <div className="mx-auto size-20 overflow-hidden rounded-full border-3 border-white">
                {yours ? (
                  <span className="flex size-full items-center justify-center bg-sun text-3xl font-bold text-ink">
                    {username[0].toUpperCase()}
                  </span>
                ) : (
                  <svg viewBox="0 0 80 80" className="size-full">
                    {portrait}
                  </svg>
                )}
              </div>
              <p className="mt-3 truncate text-xl font-bold">{yours ? username : name}</p>
              <p className="mt-0.5">{yours ? "Your page" : role}</p>
              <div className="mt-5 flex flex-col gap-3 text-left text-[0.9375rem]">
                {links.map(({ title, icon }) => (
                  <p
                    key={title}
                    className={`flex items-center gap-3 bg-surface px-3.5 py-3 ${i === 1 ? "text-ink" : ""} ${row}`}
                  >
                    <RowIcon icon={icon} />
                    {title}
                  </p>
                ))}
                <p
                  className={`flex items-center gap-3 border-2 border-dashed border-current px-3 py-2.5 ${
                    i === 2 ? "" : "rounded-lg"
                  }`}
                >
                  <EyeOff className="size-4.5 shrink-0" />
                  Private: {secret}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
