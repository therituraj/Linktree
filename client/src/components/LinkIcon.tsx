import { Globe, Mail, Phone } from "lucide-react";
import { brandPaths, type BrandKey } from "../utils/brandPaths";
import { brandFor } from "../utils/linkIcon";

/** The site's logo when we know it, otherwise a generic glyph. Drawn locally, so
 *  visitors' browsers never ask a third party for an icon. */
export default function LinkIcon({
  url,
  platform,
  className = "size-5",
}: {
  url: string;
  platform?: string;
  className?: string;
}) {
  const brand = platform && platform in brandPaths ? (platform as BrandKey) : brandFor(url);
  if (brand) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`shrink-0 ${className}`}>
        <path d={brandPaths[brand].path} />
      </svg>
    );
  }
  const Icon = /^mailto:/i.test(url) ? Mail : /^tel:/i.test(url) ? Phone : Globe;
  return <Icon aria-hidden className={`shrink-0 ${className}`} />;
}
