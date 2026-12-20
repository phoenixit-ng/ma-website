# Manna Academy website

The public website for Manna Academy (Kaduna). Next.js App Router, TypeScript, Tailwind CSS 4, and GSAP for the scroll scenes on desktop.

Design: `docs/superpowers/specs/2026-11-25-manna-website-design.md`. Build plan: `docs/superpowers/plans/`. Programme reference: the master implementation blueprint held by Phoenix Information Technology.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (Vitest)
npm run build      # stops if published content still holds a [placeholder]
npm run e2e        # end-to-end tests (Playwright); run a build first
npm run typecheck
npm run scan       # the brand kit's text scanner (needs ../manna-academy-brand and Python)
```

Node 20.9 or later. The tests use Playwright's Chromium (`npx playwright install chromium`). To reuse a Chromium that is already on the machine, set `PW_CHROMIUM_PATH` to its executable.

## Where things live

| Path | What it holds |
|---|---|
| `src/content/` | The site's words and facts: `site.ts`, `stages.ts`, `school.ts`, `pages.ts`, plus `news/*.json` and `events/*.json` |
| `src/lib/content/` | The only door pages use to reach content. Today it reads local files; later it calls the portal |
| `src/lib/seo/` | Page metadata, structured data and security headers |
| `src/lib/forms/` | Form schemas, spam guard, mail, and the adapter that will hand submissions to the portal |
| `src/components/scenes/` | The home page's scroll scenes |
| `src/components/motion/` | Particle sky, smooth scrolling, reveals, and the motion tier that decides what a device gets |
| `src/proxy.ts`, `redirects.json`, `gone.json` | Old WordPress addresses: redirects in one hop, and 410 for the five spam posts |
| `scripts/sync-brand.mjs` | Copies tokens, fonts, logos and plain share images from the brand kit |
| `scripts/photo-list.mjs` | The photos on the site: source file, name, category and alt text |
| `scripts/build-photos.mjs` | `npm run photos`: converts those photos to WebP and rebuilds the share images |

## Editing content

- Facts about the school are in `src/content/site.ts`. They come from the brand kit; change them there first.
- A news item is one JSON file in `src/content/news/` with `id`, `slug`, `title`, `date` (ISO), `category` (`news`, `blog` or `announcement`), `excerpt` and `bodyHtml`. Events go in `src/content/events/` and add `start`, an optional `end`, and `venue`.
- A fact the school has not confirmed is written as a `[bracketed placeholder]`. The build fails while one sits in published content. Supply the fact, or keep the content under `src/content/unpublished/`.
- To hide a page, set `published: false` in `src/content/pages.ts`. It leaves the navigation and the sitemap.
- Only photos cleared for public use are copied in by `npm run sync`. A photo that is not in `src/content/photos.generated.ts` cannot be used.

What the school still needs to confirm or supply is listed in `docs/content-to-confirm.md`.

## Motion

Every scene is complete HTML first. Motion is added on top according to the device:

- **none**: the visitor asked for reduced motion. Nothing moves.
- **lite**: phones and low-memory devices. Reveals only. No pinning, no smooth scrolling, and no animation library is downloaded.
- **full**: desktops. Pinned scenes, smooth scrolling and the turning particle cloud.

Elements that GSAP transforms must not also carry Tailwind `scale-*`, `translate-*` or `rotate-*` classes. Tailwind 4 writes those as separate CSS properties, and they multiply with GSAP's `transform`.

## Environment variables

See `.env.example`. None are needed to run the site locally.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical links, sitemap and share cards |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FORMS_TO` | Form delivery through the school's mailbox. Without them, forms tell the visitor to phone the office |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET` | Cloudflare Turnstile on the forms. Set both or neither |
| `REVALIDATION_SECRET` | Lets the portal refresh pages through `POST /api/revalidate` |
| `PORTAL_API_URL`, `PORTAL_API_SECRET` | Reserved for the portal connection |

## The portal connection (not built yet)

Three places change when the portal API exists, and nothing else:

1. `src/lib/content/index.ts`: the async loaders (`getNews`, `getEvents`, `getAnnouncements`) call the portal's public endpoints.
2. `src/lib/forms/adapter.ts`: the three submit functions post to the portal and return its reference.
3. The portal calls `POST /api/revalidate` after publishing. Headers: `x-manna-signature`, `x-manna-timestamp` (milliseconds) and `x-manna-event-id`. The signature is HMAC-SHA256, in hex, over `timestamp.eventId.rawBody` with `REVALIDATION_SECRET`. Body: `{ "type": "content.published", "tags": ["news"] }`.

## Branches

`main` is production, `develop` is staging, and work happens on `feature/*`. Every pull request runs the checks in `.github/workflows/ci.yml`.
