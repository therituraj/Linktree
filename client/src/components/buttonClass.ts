const variants = {
  primary: "bg-pine text-white hover:bg-pine-deep",
  secondary: "border border-line-strong bg-surface text-ink hover:border-ink",
  quiet: "text-muted hover:bg-sunken hover:text-ink",
  danger: "bg-danger text-white hover:brightness-90",
} as const;

export type ButtonVariant = keyof typeof variants;

export const buttonClass = (
  variant: ButtonVariant = "primary",
  size: "sm" | "md" = "md",
) =>
  `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    size === "sm" ? "min-h-9 px-3" : "min-h-11 px-4"
  } ${variants[variant]}`;
