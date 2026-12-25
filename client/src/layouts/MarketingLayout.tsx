import { Link, Outlet } from "react-router-dom";
import Logo from "../components/Logo";
import { buttonClass } from "../components/buttonClass";
import { useAuth } from "../context/auth";

export default function MarketingLayout() {
  const { user } = useAuth();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" aria-label="Linktree home">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1.5">
          {user ? (
            <Link to="/dashboard" className={buttonClass()}>
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/signin" className={buttonClass("quiet")}>
                Sign in
              </Link>
              <Link to="/signup" className={buttonClass()}>
                Create page
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
}
