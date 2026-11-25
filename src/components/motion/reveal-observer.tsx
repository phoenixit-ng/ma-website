"use client";

import { useEffect } from "react";

/**
 * One observer for every [data-reveal] element. It also watches for elements added later, which
 * happens on navigation and when a scene swaps its layout after the window is resized.
 */
export function RevealObserver() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = "";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
    );

    const watch = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((node) => observer.observe(node));
    };
    watch(document);

    const additions = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches("[data-reveal]:not([data-revealed])")) observer.observe(node);
          watch(node);
        }
      }
    });
    additions.observe(document.body, { childList: true, subtree: true });

    return () => {
      additions.disconnect();
      observer.disconnect();
    };
  }, []);

  return null;
}
