"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ChipProps = { pressed: boolean; onToggle: () => void; children: ReactNode; className?: string };

export function Chip({ pressed, onToggle, children, className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        "h-11 rounded-full border px-5 text-[0.9375rem] font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-soft active:scale-[0.97]",
        pressed
          ? "border-brand bg-brand text-white"
          : "border-border-input bg-white text-ink hover:border-brand hover:text-brand",
        className,
      )}
    >
      {children}
    </button>
  );
}
