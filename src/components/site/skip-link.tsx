"use client";

export function SkipLink() {
  return (
    <a
      href="#main"
      onClick={() => document.getElementById("main")?.focus()}
      className="fixed top-3 left-3 z-(--z-skip) -translate-y-20 rounded-full bg-brand px-5 py-3 font-semibold text-white transition-transform duration-150 focus-visible:translate-y-0"
    >
      Skip to main content
    </a>
  );
}
