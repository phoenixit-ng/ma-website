"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "radix-ui";
import { ListIcon, XIcon } from "@phosphor-icons/react";
import { mainNav, site } from "@/content/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { telHref } from "@/lib/links";

const RESULTS_HREF = "/parents#results";

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  // A sentinel at the top of the page tells us when the visitor has scrolled, without a scroll listener.
  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-6" />
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-(--z-header) transition-[background-color,box-shadow,backdrop-filter] duration-300 ease-soft",
          scrolled ? "bg-white/85 shadow-sm backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <div className="wrap flex h-(--header-h) items-center justify-between gap-3">
          <Link href="/" aria-label="Manna Academy, home" className="flex shrink-0 items-center rounded-md">
            <img src="/logos/logo-desktop.svg" alt="" width={190} height={44} className="hidden h-11 w-auto min-[1400px]:block" />
            <img src="/logos/logo-mobile.svg" alt="" width={39} height={44} className="h-11 w-auto min-[1400px]:hidden" />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul
              className={cn(
                "flex items-center gap-0.5 rounded-full border p-1.5 transition-[background-color,border-color] duration-300",
                scrolled ? "border-transparent bg-transparent" : "border-glass-border bg-glass backdrop-blur-xl",
              )}
            >
              {mainNav.map((link) => {
                const current = isCurrent(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "block rounded-full px-3 py-2 text-sm font-semibold transition-[background-color,color] duration-150",
                        current ? "bg-brand text-white" : "text-ink hover:bg-blue-100 hover:text-brand",
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <a
              href={site.portalUrl}
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:text-brand min-[1400px]:block"
            >
              Parent portal
            </a>
            <Link
              href={RESULTS_HREF}
              className="hidden rounded-full px-3 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:text-brand min-[1400px]:block"
            >
              Check results
            </Link>
            <Button href="/admissions#apply" size="sm" className="ml-1.5">
              Apply now
            </Button>

            {/* Without JavaScript the menu dialog cannot open, so offer a plain link to the footer navigation. */}
            <noscript>
              <a
                href="#footer-nav"
                className="grid h-11 place-items-center rounded-full border border-glass-border bg-white px-4 text-sm font-semibold text-ink min-[1400px]:hidden"
              >
                Menu
              </a>
            </noscript>

            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger
                aria-label="Open menu"
                data-needs-js
                className="grid size-11 place-items-center rounded-full border border-glass-border bg-glass text-ink backdrop-blur-xl transition-transform duration-150 active:scale-[0.95] min-[1400px]:hidden"
              >
                <ListIcon aria-hidden size={22} weight="bold" />
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-overlay transition-opacity duration-300 starting:opacity-0" />
                <Dialog.Content
                  aria-describedby={undefined}
                  className="fixed inset-y-0 right-0 z-(--z-overlay) flex w-full max-w-md flex-col overflow-y-auto bg-white shadow-xl transition-[translate,opacity] duration-300 ease-soft starting:translate-x-8 starting:opacity-0"
                >
                  <div className="flex h-(--header-h) shrink-0 items-center justify-between px-5">
                    <Dialog.Title className="type-title text-ink">Menu</Dialog.Title>
                    <Dialog.Close
                      aria-label="Close menu"
                      className="grid size-11 place-items-center rounded-full border border-border text-ink transition-transform duration-150 active:scale-[0.95]"
                    >
                      <XIcon aria-hidden size={20} weight="bold" />
                    </Dialog.Close>
                  </div>

                  <nav aria-label="Mobile" className="px-5 pt-2">
                    <ul>
                      {mainNav.map((link) => (
                        <li key={link.href} className="border-b border-divider">
                          <Link
                            href={link.href}
                            aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                            onClick={() => setOpen(false)}
                            className="block py-4 font-display text-2xl font-bold text-ink aria-[current=page]:text-brand"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>

                  <div className="flex flex-col gap-3 px-5 py-6">
                    <Button href="/admissions#apply" className="w-full">
                      Apply now
                    </Button>
                    <Button href="/contact#visit" variant="brand" className="w-full">
                      Book a visit
                    </Button>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <a href={site.portalUrl} className="rounded-xl bg-tint px-4 py-3 text-center text-[0.9375rem] font-semibold text-brand">
                        Parent portal
                      </a>
                      <Link
                        href={RESULTS_HREF}
                        onClick={() => setOpen(false)}
                        className="rounded-xl bg-tint px-4 py-3 text-center text-[0.9375rem] font-semibold text-brand"
                      >
                        Check results
                      </Link>
                    </div>
                  </div>

                  <div className="mt-auto bg-tint px-5 py-6 text-[0.9375rem] text-ink-soft">
                    <p className="font-semibold text-ink">Call the school office</p>
                    <ul className="mt-2 flex flex-col gap-1">
                      {site.phones.map((phone) => (
                        <li key={phone}>
                          <a href={telHref(phone)} className="font-semibold text-brand">
                            {phone}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </div>
      </header>
    </>
  );
}
