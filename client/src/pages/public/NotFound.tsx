import { Link } from "react-router-dom";
import { buttonClass } from "../../components/buttonClass";
import { useTitle } from "../../hooks/useTitle";

export default function NotFound({ username }: { username?: string }) {
  useTitle("Page not found | Linktree");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center">
      <h1 className="text-3xl font-bold wrap-anywhere">
        {username ? `There's no page for @${username}` : "There's nothing at this address"}
      </h1>
      <p className="mt-3 text-muted">
        {username
          ? "The username may be misspelled, or its owner has taken the page down."
          : "Check the address, or start from the home page."}
      </p>
      <Link to="/" className={`mt-7 ${buttonClass()}`}>
        Go to the home page
      </Link>
    </main>
  );
}
