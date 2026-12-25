import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Globe } from "lucide-react";
import { useAuth } from "../context/auth";
import { brandPaths } from "../utils/brandPaths";
import Logo from "./Logo";

const linkClass =
  "inline-flex min-h-10 items-center gap-2.5 underline-offset-4 hover:text-pine hover:underline";

export default function Footer() {
  const { user } = useAuth();
  const pages = user
    ? [
        ["Dashboard", "/dashboard"],
        ["Links", "/links"],
        ["Notes", "/notes"],
      ]
    : [
        ["Create page", "/signup"],
        ["Sign in", "/signin"],
      ];

  return (
    <footer className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto_auto] md:gap-x-20">
      <div className="col-span-2 md:col-span-1">
        <Link to="/" aria-label="Linktree home" className="inline-block">
          <Logo />
        </Link>
        <p className="mt-3 max-w-xs leading-relaxed text-muted">
          Your links and notes on one page, with the private ones kept private.
        </p>
      </div>

      <Column title="Your page">
        {pages.map(([label, to]) => (
          <li key={to}>
            <Link to={to} className={linkClass}>
              {label}
            </Link>
          </li>
        ))}
      </Column>

      <Column title="Made by Rituraj">
        <li>
          <a href="https://therituraj.in" target="_blank" rel="noopener" className={linkClass}>
            <Globe className="size-4.5" aria-hidden />
            therituraj.in
          </a>
        </li>
        <li>
          <a href="https://github.com/therituraj" target="_blank" rel="noopener" className={linkClass}>
            <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" role="img" aria-label="GitHub">
              <path d={brandPaths.github.path} />
            </svg>
            @therituraj
          </a>
        </li>
      </Column>
    </footer>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-2">{children}</ul>
    </div>
  );
}
