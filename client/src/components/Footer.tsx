import { Link } from "react-router-dom";
import { Zap} from "lucide-react";

const columns = [
  {
    title: "Product",
    links: ["Features", "Templates", "Analytics", "Pricing"],
  },
  {
    title: "Company",
    links: ["About", "Blog", "Careers", "Press"],
  },
  {
    title: "Resources",
    links: ["Help center", "Creator guide", "API docs", "Status"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Cookies"],
  },
];

const socials = [
  { icon: Zap, label: "Instagram" },
  { icon: Zap, label: "Twitter" },
  { icon: Zap, label: "YouTube" },
  { icon: Zap, label: "GitHub" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/6 bg-ink">
      <div className="h-0.2 w-full bg-spectrum-linear" />

      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-spectrum-linear">
                <Zap className="h-4 w-4 text-void" strokeWidth={2.5} fill="currentColor" />
              </span>
              <span className="font-display text-lg font-bold text-mist">linktree</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-mist-dim">
              One link. Every side of you. Built for creators who have more
              than one thing to share.
            </p>
            <div className="mt-5 flex gap-3">
              {socials.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-mist-dim transition-colors hover:border-white/25 hover:text-mist"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-display text-sm font-semibold text-mist">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-mist-dim transition-colors hover:text-mist"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/6 pt-6 text-xs text-mist-dim md:flex-row">
          <p className="font-mono">© {new Date().getFullYear()} linktree.to — all rights reserved</p>
          <p className="font-mono">made for people with more than one link to share</p>
        </div>
      </div>
    </footer>
  );
}
