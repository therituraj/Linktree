import type { CSSProperties } from "react";

/** A page's look. Edited in Appearance, stored as JSON on the user, and drawn by
 *  PageView, which every preview and the public page share. */
export interface PageTheme {
  background: "solid" | "gradient";
  backgroundColor: string;
  gradientFrom: string;
  gradientTo: string;
  textColor: string;
  accent: string;
  buttonStyle: "solid" | "outline" | "glass" | "shadow";
  buttonRadius: "sharp" | "rounded" | "pill";
  font: "sans" | "display" | "serif" | "mono" | "round";
  layout: "center" | "left";
}

/** What the API may return: {} for a new account, or an older partial theme. */
export type StoredTheme = Partial<Omit<PageTheme, "background">> & {
  background?: PageTheme["background"] | "void";
};

export const defaultTheme: PageTheme = {
  background: "solid",
  backgroundColor: "#eef3ec",
  gradientFrom: "#cfe3f1",
  gradientTo: "#f3e6d6",
  textColor: "#16231d",
  accent: "#1c5a43",
  buttonStyle: "solid",
  buttonRadius: "rounded",
  font: "sans",
  layout: "center",
};

const preset = (name: string, theme: Partial<PageTheme>) => ({
  name,
  theme: { ...defaultTheme, ...theme },
});

export const presets = [
  preset("Pine", {}),
  preset("Poster", {
    backgroundColor: "#f4c542",
    textColor: "#1a160a",
    accent: "#ffffff",
    buttonStyle: "shadow",
    buttonRadius: "sharp",
    font: "display",
  }),
  preset("Harbour", {
    background: "gradient",
    gradientFrom: "#bcd8ea",
    gradientTo: "#f4e4d0",
    textColor: "#14304a",
    accent: "#14304a",
    buttonStyle: "glass",
  }),
  preset("Night shift", {
    backgroundColor: "#151a24",
    textColor: "#eef1f6",
    accent: "#8fb8ff",
    buttonStyle: "outline",
  }),
  preset("Broadsheet", {
    backgroundColor: "#ffffff",
    textColor: "#191919",
    accent: "#191919",
    buttonStyle: "outline",
    buttonRadius: "sharp",
    font: "serif",
    layout: "left",
  }),
  preset("Tangerine", {
    backgroundColor: "#ff7a4d",
    textColor: "#32100a",
    accent: "#32100a",
    buttonRadius: "pill",
    font: "round",
  }),
  preset("Terminal", {
    backgroundColor: "#0e1512",
    textColor: "#c9f2d6",
    accent: "#5be38a",
    buttonStyle: "outline",
    buttonRadius: "sharp",
    font: "mono",
    layout: "left",
  }),
  preset("Damson", {
    backgroundColor: "#3a1730",
    textColor: "#fbe9f0",
    accent: "#ffb3cd",
    buttonRadius: "pill",
    font: "serif",
  }),
];

function luminance(hex: string): number {
  const channel = (at: number) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Near-black or white, whichever reads better on the given colour. */
export const readableOn = (hex: string) =>
  contrast(hex, "#111111") >= contrast(hex, "#ffffff") ? "#111111" : "#ffffff";

export function resolveTheme(stored: StoredTheme | null | undefined): PageTheme {
  const { background, ...rest } = stored ?? {};
  const theme = { ...defaultTheme, ...rest, background: background ?? "solid" };
  if (theme.background === "void") {
    // The original dark default.
    return { ...theme, background: "solid", backgroundColor: "#0b0b14", textColor: "#f5f3ff" };
  }
  // Older themes chose a background but had no text colour of their own.
  if (background && !stored?.textColor) {
    theme.textColor = readableOn(
      theme.background === "gradient" ? theme.gradientFrom : theme.backgroundColor,
    );
  }
  return theme as PageTheme;
}

/** Lowest contrast between the text and any part of the background. */
export function textContrast(theme: PageTheme): number {
  const backs =
    theme.background === "gradient"
      ? [theme.gradientFrom, theme.gradientTo]
      : [theme.backgroundColor];
  return Math.min(...backs.map((back) => contrast(back, theme.textColor)));
}

export const fonts: Record<PageTheme["font"], { label: string; className: string }> = {
  sans: { label: "Grotesk", className: "font-sans" },
  display: { label: "Poster", className: "font-display" },
  serif: { label: "Serif", className: "font-serif" },
  mono: { label: "Mono", className: "font-mono" },
  round: { label: "Rounded", className: "font-round" },
};

export const pageStyle = (theme: PageTheme): CSSProperties => ({
  color: theme.textColor,
  background:
    theme.background === "gradient"
      ? `linear-gradient(170deg, ${theme.gradientFrom}, ${theme.gradientTo})`
      : theme.backgroundColor,
});

export const buttonRadius = { sharp: 0, rounded: 12, pill: 999 } as const;

export function buttonStyle(theme: PageTheme): CSSProperties {
  const text = theme.textColor;
  switch (theme.buttonStyle) {
    case "outline":
      return { border: `1.5px solid ${theme.accent}`, color: text };
    case "glass":
      return {
        background: `color-mix(in srgb, ${readableOn(text)} 45%, transparent)`,
        border: `1px solid color-mix(in srgb, ${theme.accent} 28%, transparent)`,
        color: text,
      };
    case "shadow":
      return {
        background: theme.accent,
        color: readableOn(theme.accent),
        border: `2px solid ${text}`,
        boxShadow: `4px 4px 0 ${text}`,
      };
    default:
      return { background: theme.accent, color: readableOn(theme.accent) };
  }
}
