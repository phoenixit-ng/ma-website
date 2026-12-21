import Link from "next/link";
import { footerNav, site } from "@/content/site";
import { isPublished } from "@/lib/content";
import { mapLinks, telHref } from "@/lib/links";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-tint text-ink">
      <div className="wrap grid gap-12 pt-20 pb-10 lg:grid-cols-[1.3fr_2fr] lg:gap-16">
        <div>
          <img src="/logos/emblem.svg" alt="Manna Academy emblem" width={96} height={95} loading="lazy" className="size-24" />
          <p className="type-title mt-5">
            {site.name}, {site.place}
          </p>
          <address className="mt-4 not-italic text-ink-soft">
            {site.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <a href={mapLinks.directions} className="mt-2 inline-block font-semibold text-brand underline-offset-4 hover:underline">
              Get directions
            </a>
          </address>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
            {site.phones.map((phone) => (
              <li key={phone}>
                <a href={telHref(phone)} className="font-semibold text-ink underline-offset-4 hover:text-brand hover:underline">
                  {phone}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={`mailto:${site.email}`}
            className="mt-2 inline-block font-semibold text-ink underline-offset-4 hover:text-brand hover:underline"
          >
            {site.email}
          </a>
        </div>

        <nav id="footer-nav" aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {footerNav.map((group) => (
            <div key={group.title}>
              <h2 className="text-[0.9375rem] font-bold text-ink">{group.title}</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {group.links
                  .filter((link) => isPublished(link.href))
                  .map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-ink-soft underline-offset-4 hover:text-brand hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-blue-200 py-6 text-sm text-ink-soft">
        <div className="flex flex-col gap-1">
          <p>
            © {year} {site.name} ({site.place}). {site.curriculum}.
          </p>
          <p>
            Built with{" "}
            <span role="img" aria-label="love">
              ❤️
            </span>{" "}
            by{" "}
            <a
              href="https://phoenixitng.com"
              target="_blank"
              rel="noopener"
              className="font-semibold underline-offset-4 hover:text-brand hover:underline"
            >
              PhoenixITNg
            </a>
          </p>
        </div>
        <div className="flex gap-5">
          <a href={site.portalUrl} className="underline-offset-4 hover:text-brand hover:underline">
            Parent portal
          </a>
          {isPublished("/privacy") ? (
            <Link href="/privacy" className="underline-offset-4 hover:text-brand hover:underline">
              Privacy
            </Link>
          ) : null}
        </div>
      </div>

      {/* Decoration: drawn from a data attribute so it is not read, selected or checked as text. */}
      <div
        aria-hidden
        data-text={site.motto}
        className="pointer-events-none -mb-[0.16em] select-none whitespace-nowrap text-center font-display text-[clamp(2.6rem,11.2vw,11.5rem)] leading-[0.8] font-extrabold tracking-tight text-blue-100 before:content-[attr(data-text)]"
      />
    </footer>
  );
}
