import { brandPaths, type BrandKey } from "./brandPaths";

const hosts: Record<string, BrandKey> = {
  "github.com": "github",
  "gitlab.com": "gitlab",
  "instagram.com": "instagram",
  "youtube.com": "youtube",
  "youtu.be": "youtube",
  "x.com": "x",
  "twitter.com": "x",
  "tiktok.com": "tiktok",
  "spotify.com": "spotify",
  "facebook.com": "facebook",
  "fb.com": "facebook",
  "discord.com": "discord",
  "discord.gg": "discord",
  "twitch.tv": "twitch",
  "mastodon.social": "mastodon",
  "bsky.app": "bluesky",
  "threads.net": "threads",
  "threads.com": "threads",
  "medium.com": "medium",
  "substack.com": "substack",
  "t.me": "telegram",
  "telegram.org": "telegram",
  "wa.me": "whatsapp",
  "whatsapp.com": "whatsapp",
  "pinterest.com": "pinterest",
  "soundcloud.com": "soundcloud",
  "reddit.com": "reddit",
  "patreon.com": "patreon",
  "behance.net": "behance",
  "dribbble.com": "dribbble",
  "figma.com": "figma",
  "notion.so": "notion",
  "notion.site": "notion",
  "music.apple.com": "applemusic",
  "bandcamp.com": "bandcamp",
  "dev.to": "devto",
  "stackoverflow.com": "stackoverflow",
  "ko-fi.com": "kofi",
};

/** Match the host or any parent domain, so open.spotify.com finds spotify.com. */
export function brandFor(url: string): BrandKey | null {
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return null;
  }
  while (host.includes(".")) {
    if (hosts[host]) return hosts[host];
    host = host.slice(host.indexOf(".") + 1);
  }
  return null;
}

export const socialPlatforms: { key: string; label: string }[] = [
  ...(
    [
      "instagram", "youtube", "tiktok", "x", "threads", "bluesky", "mastodon", "facebook",
      "github", "discord", "twitch", "spotify", "soundcloud", "whatsapp", "telegram",
      "pinterest", "reddit", "medium", "substack", "patreon", "dribbble", "behance",
    ] as BrandKey[]
  ).map((key) => ({ key, label: brandPaths[key].title })),
  { key: "email", label: "Email" },
  { key: "website", label: "Website" },
];
