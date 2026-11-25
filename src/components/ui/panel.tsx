import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Frosted white panel. Used for the navigation pill and the contact card, not as a general card. */
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-glass-border bg-glass shadow-glow backdrop-blur-xl", className)}>
      {children}
    </div>
  );
}
