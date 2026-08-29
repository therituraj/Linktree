import type { ReactNode } from "react";

interface PhoneMockupProps {
  children: ReactNode;
  className?: string;
}

/**
 * Full-height iPhone frame for live-previewing the public link page.
 * Wrap it in a sized parent (e.g. `h-[calc(100vh-11rem)]`) to control
 * how tall it renders; the frame itself fills that height.
 */
export default function PhoneMockup({ children, className = "" }: PhoneMockupProps) {
  return (
    <div className={`relative mx-auto flex h-full w-full max-w-[300px] justify-center ${className}`}>
      <div className="prism-ring absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-20" />

      <div className="relative flex h-full w-full flex-col rounded-[3rem] border border-white/10 bg-ink/90 p-3 shadow-2xl backdrop-blur-xl">
        {/* Notch */}
        <div className="pointer-events-none absolute left-1/2 top-3 z-10 h-6 w-32 -translate-x-1/2 rounded-full bg-void" />

        <div className="flex-1 overflow-y-auto rounded-[2.4rem] bg-void px-5 pb-6 pt-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}