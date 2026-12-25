import type { PageTheme } from "../theme/theme";
import type { PageData } from "../types";
import PageView from "./PageView";

/** A phone-sized, non-interactive view of a page. */
export default function PagePreview({
  page,
  theme,
  className = "h-150",
}: {
  page: PageData;
  theme: PageTheme;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Preview of @${page.username}'s page`}
      className={`mx-auto w-full max-w-76 overflow-hidden rounded-[2.25rem] border-[7px] border-ink bg-ink ${className}`}
    >
      <div
        className="h-full overflow-y-auto rounded-[1.75rem] [scrollbar-width:none]"
      >
        <PageView page={page} theme={theme} className="min-h-full [zoom:0.78]" />
      </div>
    </div>
  );
}
