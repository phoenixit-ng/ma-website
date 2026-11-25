# Manna Academy website implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Manna Academy public website in Next.js: a light-theme, scroll-led home page and the inner pages, statically rendered and built for search, with content behind an interface the portal can feed later.

**Architecture:** Server Components render every page as static HTML from a typed content layer in `src/lib/content`. Motion lives in small client components under `src/components/scenes` and `src/components/motion`, each with a complete static state, so content never depends on JavaScript. Forms post to route handlers that validate with shared rules and send mail over SMTP.

**Tech stack:** Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.5, GSAP 3.15.1 (ScrollTrigger, SplitText), Lenis, `@phosphor-icons/react` 2.1.10, Zod, Nodemailer, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-25-manna-website-design.md`. Read it first. The approved motion sketch is `../concept-preview/index.html` (dark; the build inverts it to light).

**Brand kit (read only):** `../manna-academy-brand` (below: `KIT`). Reference app: `KIT/07-Website-Design-System/app`.

## Global constraints

- Light theme only. No dark mode, no theme toggle.
- Colours come from kit tokens (`KIT/02-Colour-and-Tokens/css/manna-tokens.css`). Manna Blue `#004396`, Manna Gold `#FEC501`, Scholar Navy `#001C4A`. Gold is never text on white.
- Display font Outfit (500, 700, 800), body font Source Sans 3, both self-hosted through `next/font`. No Google Fonts `<link>`.
- Only photos whose manifest `public_use` starts with "cleared". No photo rendered wider than its intrinsic width.
- British spelling, sentence case, no em or en dashes, no word from the kit's banned list (`KIT/14-Source-Files/BRAND-SPEC-FOR-BUILDERS.md` section 7). `python KIT/14-Source-Files/build-scripts/scan_text.py src` must report 0 findings.
- No invented facts. Unknown facts are `[bracketed placeholders]` in content and listed in `docs/content-to-confirm.md`.
- Every scene renders complete with JavaScript off and under `prefers-reduced-motion: reduce`.
- Animate `transform` and `opacity` only. No `window.addEventListener("scroll")`. One smooth-scroll engine (Lenis), desktop only.
- Icons from Phosphor only. One eyebrow per three sections at most. One label per CTA intent: "Apply now", "Book a visit".
- Secrets live in environment variables. Nothing from `../microman_*.sql` or the WordPress folder is committed except extracted public post text.
- Commit after every task. End commit messages with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review focus

1. JavaScript disabled: every page shows all text and images, and navigation links work. (Task 13 test.)
2. Reduced motion: no pinned sections, canvas draws one still frame, no smooth scrolling. (Task 13 test.)
3. 360 px wide phone: no sideways scroll on any page, and the hero CTA is visible without scrolling. (Task 13 test.)
4. Form abuse and failure: honeypot filled, missing fields, over-long input, SMTP down. The visitor sees a clear state and nothing is sent twice. (Task 11 tests.)
5. Content with a placeholder or `published: false`: page is absent from routes, navigation and the sitemap. (Task 3 tests.)

## File structure

```
src/app/                      routes (layout, page per URL, sitemap.ts, robots.ts, not-found.tsx, api/*)
src/styles/                   globals.css, kit token copies (brand/)
src/content/                  site.ts, stages.ts, facilities.ts, faq.ts, pages.ts, news/*.json, events/*.json, photos.generated.ts
src/lib/content/              types.ts, index.ts (the only content entry point), publish.ts
src/lib/seo/                  metadata.ts, jsonld.ts
src/lib/forms/                schemas.ts, mail.ts, guard.ts
src/components/site/          header, footer, logo, skip-link
src/components/ui/            button, field, chip, panel, section-heading, photo
src/components/motion/        sky-canvas, smooth-scroll, reveal, word-fill, ring-wipe, use-motion-tier
src/components/scenes/        hero-rings, statement, growing-card, stage-cube, photo-rail, admission-steps, latest-news, contact-card
src/components/forms/         visit-form, enquiry-form, application-form
scripts/                      sync-brand.mjs, extract-wp-content.py, check-placeholders.mjs
redirects.json                old WordPress URLs to new ones; gone.json for 410s
tests/unit/                   Vitest
tests/e2e/                    Playwright
```

---

### Task 1: Project scaffold and brand sync

**Files:** `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `.env.example`, `README.md`, `scripts/sync-brand.mjs`, `src/styles/brand/*`, `src/styles/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `public/{fonts,logos,photos,devices}/*`, `src/content/photos.generated.ts`, `tests/unit/photos.test.ts`

**Produces:** `npm run dev|build|test|e2e|sync`; `photos: Record<string, Photo>` where `Photo = { stem: string; alt: string; width: number; height: number; category: string; src800?: string; src400: string }`; CSS variables from the kit plus site tokens `--surface`, `--surface-tint`, `--ink`, `--ink-soft`, `--brand`, `--accent`, `--glow` in `globals.css`; Tailwind theme names `font-display`, `font-body`.

- [ ] Step 1: Scaffold Next.js with the pinned versions above; add scripts `dev`, `build`, `start`, `test` (vitest run), `e2e` (playwright test), `sync` (node scripts/sync-brand.mjs), `scan`.
- [ ] Step 2: Write `tests/unit/photos.test.ts`: every entry in `photos` has `alt.length > 0`; no stem matches a manifest entry whose `public_use` does not start with "cleared"; `photos` has 24 entries.
- [ ] Step 3: Run `npm test`. Expected: fail, module missing.
- [ ] Step 4: Write `scripts/sync-brand.mjs`: copy kit token CSS, header and footer logos, favicons (`KIT/04-Favicons-and-App-Icons/nextjs-app-router`), graphic devices `rings-*`, `star-*`, and the cleared photos (400w and 800w AVIF and WebP) into `public/`; generate `src/content/photos.generated.ts` from `selects/manifest.json`. Run it and commit the output.
- [ ] Step 5: `globals.css`: import Tailwind, kit tokens, then site tokens (light surfaces: white and blue-50; ink: Scholar Navy; brand: Manna Blue; accent: Manna Gold; glow: `rgba(0,67,150,.18)`). `layout.tsx`: `lang="en-GB"`, Outfit and Source Sans 3 via `next/font`, placeholder page.
- [ ] Step 6: `npm test` passes; `npm run build` passes.
- [ ] Step 7: Commit "Scaffold Next.js app and sync brand assets".

### Task 2: UI primitives and site shell

**Files:** `src/components/ui/{button,field,chip,panel,section-heading,photo}.tsx`, `src/components/site/{header,footer,logo,skip-link}.tsx`, `src/app/layout.tsx`, `tests/e2e/shell.spec.ts`

**Consumes:** `photos`, tokens. **Produces:** `<Button variant="primary"|"ghost" href?>`, `<Field label hint? error? id>`, `<Chip pressed onToggle>`, `<Panel>` (frosted white glass), `<SectionHeading lead accent as="h2"|"h1">` (uppercase two-tone: `lead` navy, `accent` Manna Blue), `<Photo stem sizes priority? className?>` (never upscales; picks 400w or 800w), `<Header>`, `<Footer>`.

- [ ] Step 1: Write `tests/e2e/shell.spec.ts`: skip link is first tab stop and moves focus to `#main`; header nav is one line at 1024 px and at most 80 px tall; at 390 px the menu button opens a dialog that traps focus and closes on Escape; footer shows the address "Plot C2A Hakimi Road" and three phone numbers.
- [ ] Step 2: Run `npm run e2e -- shell`. Expected: fail.
- [ ] Step 3: Build the primitives and shell. Header: crest and wordmark left, frosted pill nav centre (About, Academics, Admissions, Facilities, News, Contact), "Apply now" gold button right. Port the mobile sheet's accessibility behaviour from the kit reference app's header. Radius rule: pill for buttons and chips, 24 px for panels and media, 8 px for inputs.
- [ ] Step 4: e2e passes. Commit "Add UI primitives, header and footer".

### Task 3: Content layer

**Files:** `src/lib/content/{types,index,publish}.ts`, `src/content/{site,stages,facilities,faq,pages}.ts`, `src/content/news/.gitkeep`, `src/content/events/.gitkeep`, `scripts/check-placeholders.mjs`, `docs/content-to-confirm.md`, `tests/unit/content.test.ts`

**Produces (all from `@/lib/content`):**

```ts
type Stage = { slug: 'prep-class-and-nursery'|'primary'|'junior-secondary'|'senior-secondary'; name: string; years: string; summary: string; body: string[]; photo: string; faq: Faq[] }
type Facility = { slug: string; name: string; summary: string; photos: string[] }
type Faq = { q: string; a: string }
type NewsItem = { slug: string; title: string; date: string; excerpt: string; bodyHtml: string; image?: string }
type EventItem = NewsItem & { start: string; end?: string; venue: string }
type PageMeta = { path: string; title: string; description: string; published: boolean }
getSite(): Site            // name, motto, address, phones[], email, geo, sections
getStages(): Stage[]; getStage(slug): Stage | undefined
getFacilities(): Facility[]
getFaq(group: 'admissions'|'general'): Faq[]
getNews(limit?: number): Promise<NewsItem[]>; getNewsItem(slug): Promise<NewsItem | undefined>
getEvents(limit?: number): Promise<EventItem[]>; getEvent(slug): Promise<EventItem | undefined>
getPages(): PageMeta[]; isPublished(path: string): boolean
hasPlaceholder(text: string): boolean   // true for /\[[^\]]+\]/
```

- [ ] Step 1: Write `tests/unit/content.test.ts`: `getStages()` returns the four slugs in order; `getSite().phones` equals `['0802 271 4004','0912 904 0404','0809 044 4402']`; `getSite().email === 'info@mannaacademy.sch.ng'`; news is sorted newest first and `getNews(3)` returns at most 3; `hasPlaceholder('[Founded year]')` is true and `hasPlaceholder('Basic 1 to 6')` is false; `isPublished('/privacy')` is false; a page marked published whose content has a placeholder makes `check-placeholders.mjs` exit 1 (run it against a fixture).
- [ ] Step 2: Run tests. Expected: fail.
- [ ] Step 3: Implement. `site.ts` values come from `KIT/14-Source-Files/build-scripts/brand.py` (copy the values, cite the source in a comment). Stage, facility and FAQ copy: draft, plain, limited to facts in the kit spec section 1; everything else is a placeholder and goes in `docs/content-to-confirm.md`. `/privacy`, `/results` and fees content are `published: false`. News and event loaders read JSON files and sanitise `bodyHtml` (allow p, h2, h3, ul, ol, li, a, strong, em, img, blockquote).
- [ ] Step 4: Tests pass. Wire `check-placeholders` into `npm run build` (prebuild). Commit "Add typed content layer with publish flags".

### Task 4: Search foundations

**Files:** `src/lib/seo/{metadata,jsonld}.ts`, `src/app/{sitemap,robots}.ts`, `src/app/opengraph-image.tsx`, `src/components/site/json-ld.tsx`, `tests/unit/seo.test.ts`

**Consumes:** content layer. **Produces:** `pageMetadata(path: string, overrides?): Metadata` (title template `%s | Manna Academy, Kaduna`, canonical from `NEXT_PUBLIC_SITE_URL`, Open Graph, Twitter); `schoolLd()`, `breadcrumbLd(trail: {name,path}[])`, `faqLd(faq: Faq[])`, `eventLd(e: EventItem)`, `articleLd(n: NewsItem)`, `websiteLd()`; `<JsonLd data>`.

- [ ] Step 1: Tests: `schoolLd()` has `@type: 'School'`, the full street address, `geo.latitude === 10.44900227`, `geo.longitude === 7.46425266`, three telephone values; `faqLd` of two items yields two `Question` entities; `websiteLd()` has no `potentialAction`; sitemap output contains `/academics/primary` and does not contain `/privacy`; `pageMetadata('/admissions').alternates.canonical` ends with `/admissions`.
- [ ] Step 2: Fail, implement, pass. The sitemap includes image entries for each page's photos. `robots.ts` allows all and points to the sitemap. Add `schoolLd()` and `websiteLd()` to the root layout.
- [ ] Step 3: Commit "Add metadata, structured data, sitemap and robots".

### Task 5: Motion foundations

**Files:** `src/components/motion/{use-motion-tier,smooth-scroll,reveal,word-fill,ring-wipe,sky-canvas}.tsx`, `src/lib/motion/shapes.ts`, `tests/unit/shapes.test.ts`

**Produces:**

```ts
useMotionTier(): 'none' | 'lite' | 'full'   // none: reduced motion; lite: viewport < 768 px or deviceMemory <= 4; full otherwise
<SmoothScroll/>            // Lenis, tier 'full' only, synced to ScrollTrigger, destroyed on unmount
<Reveal as? delay?>        // CSS + IntersectionObserver; visible by default without JS
<WordFill text className?> // words in spans, aria-label carries the full text, spans aria-hidden; scrubbed opacity .2 to 1
<RingWipe to: 'tint'|'white'> // a ring scales from centre to cover the viewport while scrubbed; decorative, aria-hidden
<SkyCanvas/>               // fixed canvas; cloud shape set by sections with data-shape="rings|cube|star|sphere" data-cx data-cy data-scale
shapePoints(shape, count): Float32Array   // xyz triples in [-1, 1]
```

- [ ] Step 1: `tests/unit/shapes.test.ts`: for each shape, `shapePoints(shape, 900).length === 2700`, every value is finite and within [-1, 1]; `rings` points are not coplanar (z range > 0.3).
- [ ] Step 2: Fail, implement `shapes.ts`, pass. Take the four shape definitions from the sketch (tilted rings, cube edges and faces, two-layer star, Fibonacci sphere).
- [ ] Step 3: Implement the components. Sky: Manna Blue and gold dots on the light background (blue at 55% opacity, gold for one particle in eight), faint drifting dots in blue-100. 1,500 particles at tier full, 600 at lite, one still frame at none. DPR capped at 1.5, paused when the document is hidden, all listeners and frames cleaned up. All GSAP is loaded by dynamic import inside effects.
- [ ] Step 4: `npm run build` passes. Commit "Add motion tier, sky canvas and scroll primitives".

### Task 6: Home, first half (hero, statement, growing card)

**Files:** `src/components/scenes/{hero-rings,statement,growing-card}.tsx`, `src/components/site/preloader.tsx`, `src/app/page.tsx`, `tests/e2e/home.spec.ts`

**Consumes:** Tasks 2, 3, 5. **Produces:** `<HeroRings/>`, `<Statement/>`, `<GrowingCard items: {stem: string; label: string}[]/>`, `<Preloader/>`.

- [ ] Step 1: e2e tests: the `h1` reads "Expanding minds" and is in the viewport at 1440x900 and 390x844 together with a "Book a visit" link; the hero has at most 4 text elements; after scrolling 3 viewports the text "The laboratories" has been visible at some point; the preloader is gone within 2 s and does not appear on a second navigation in the same session.
- [ ] Step 2: Fail, then build:
  - Hero: left-aligned headline (Outfit 500, "minds" 800 with a gold underline stroke, since gold text on white is banned), 20-word subtext at most, one gold CTA. Right: gold seal rings (SVG) around a round photo window. Pinned at tier full: rings widen and rotate, window grows and crossfades through three cleared photos, then `<RingWipe to="tint">`. Tier lite: no pin, rings and window animate in once. Hero text is server-rendered and is the LCP element.
  - Statement: `<WordFill>` on blue-50, one sentence, plus a two-tone heading "Nigerian roots / British standards".
  - Growing card: pinned; card scales from 0.32 to 1; photo at 1,100 px wide at most, centred over a blurred, lightened copy that fills the card; three items (The campus, The laboratories, The library) crossfade; card shrinks away. Blue-tinted shadow, not a glow.
- [ ] Step 3: e2e passes. Commit "Build home hero, statement and growing card".

### Task 7: Home, second half (stages, rail, steps, news, contact)

**Files:** `src/components/scenes/{stage-cube,photo-rail,admission-steps,latest-news,contact-card}.tsx`, `src/components/forms/visit-form.tsx`, `src/app/page.tsx`, `tests/e2e/home.spec.ts`

**Produces:** `<StageCube stages: Stage[]/>`, `<PhotoRail items: {stem; title; note}[]/>`, `<AdmissionSteps steps: {title; text}[]/>`, `<LatestNews/>` (renders nothing when fewer than 3 items), `<ContactCard/>`, `<VisitForm/>` (posts to `/api/visit`, Task 11).

- [ ] Step 1: Extend e2e: all four stage names are in the DOM as headings and each links to its stage page; the rail's Next button and the Right arrow key both move it; the steps list has 4 items in an ordered list; with zero news items no "Latest news" heading exists; the contact card shows "info@mannaacademy.sch.ng".
- [ ] Step 2: Fail, then build:
  - Stage cube: CSS 3D cube, a cleared photo per side face, turns 90 degrees per stage while pinned; text column swaps with it. Markup is four `<article>`s stacked; the pin and cube are an enhancement at tier full. Tier lite: a snap-scrolling row of four cards. Followed by a second `<RingWipe to="white">`.
  - Photo rail: native horizontal scroller with scroll snap, six cleared photos, arrow buttons, keyboard support.
  - Admission steps: pinned stepper at tier full (rail fills, active step swaps); plain ordered list otherwise. Generic wording: Enquire, Visit, Assessment, Enrol.
  - Contact card: frosted white panel, heading "Thinking about Manna? Come and see it.", the three phones, email, and `<VisitForm>` (parent's name, phone, section chips, message).
- [ ] Step 3: e2e passes. Run the taste skill's pre-flight list against the home page and fix findings. Commit "Build home stages, rail, steps, news and contact".

### Task 8: About, academics and stage pages

**Files:** `src/app/about/page.tsx`, `src/app/academics/page.tsx`, `src/app/academics/[stage]/page.tsx`, `src/components/site/page-banner.tsx`, `tests/e2e/pages.spec.ts`

**Produces:** `<PageBanner title accent? intro trail photo?/>` (one `h1`, breadcrumb nav, `data-shape` for the sky).

- [ ] Step 1: e2e: each of the six URLs returns 200 with exactly one `h1`; each stage page has a `FAQPage` and a `BreadcrumbList` JSON-LD block and a unique `<title>`; an unknown stage slug returns 404.
- [ ] Step 2: Fail, build with `generateStaticParams` and `pageMetadata`, pass. Stage page: banner, body sections, photo, FAQ accordion (native `<details>`), "Apply now" band. Headings carry the local search phrases from the spec where they read naturally.
- [ ] Step 3: Commit "Add about, academics and stage pages".

### Task 9: Admissions, facilities, gallery, contact

**Files:** `src/app/{admissions,facilities,gallery,contact}/page.tsx`, `src/components/forms/{application-form,enquiry-form}.tsx`, `src/components/site/lightbox.tsx`, `tests/e2e/pages.spec.ts`

- [ ] Step 1: e2e: each URL returns 200 with one `h1`; admissions has `FAQPage` JSON-LD and a form whose every input has a visible label; the gallery opens a dialog on click, Right arrow advances, Escape closes and focus returns; the contact page links to Google Maps with the coordinates `10.44900227,7.46425266`.
- [ ] Step 2: Fail, build, pass. Application form fields follow the 42 online admission fields in the portal (`../portal.mannaacademy.sch.ng`, online admission form view); group them into steps (child, parents, previous school, review). Port the lightbox behaviour from the kit reference app.
- [ ] Step 3: Commit "Add admissions, facilities, gallery and contact pages".

### Task 10: News, events and WordPress content

**Files:** `scripts/extract-wp-content.py`, `src/content/news/*.json`, `src/content/events/*.json`, `src/app/news/page.tsx`, `src/app/news/[slug]/page.tsx`, `src/app/events/page.tsx`, `src/app/events/[slug]/page.tsx`, `redirects.json`, `gone.json`, `next.config.ts`, `src/middleware.ts`, `tests/unit/redirects.test.ts`, `tests/e2e/news.spec.ts`

- [ ] Step 1: Write `extract-wp-content.py`: read `../microman_wp4.sql` locally, list published posts and pages (ID, slug, title, date, author, type), write genuine posts to `src/content/news/*.json` with sanitised HTML, and print every published URL path. Posts by the spam pattern found in the audit (casino content, author 1, 2026) go to `gone.json`. The script and its output contain no user, student or password data.
- [ ] Step 2: Build `redirects.json` (`{ from, to }[]`) covering every printed path, plus `/wp-admin`, `/wp-login.php`, feed and category URLs.
- [ ] Step 3: `tests/unit/redirects.test.ts`: every `to` is a published page path; no `from` appears twice; no chain (`to` never equals another `from`); `gone.json` has exactly 5 paths and none appears in `redirects.json`.
- [ ] Step 4: Wire redirects as permanent in `next.config.ts`; middleware returns 410 for `gone.json` paths. e2e: a known old path gives 308 to its target; a spam path gives 410; `/news` lists items newest first or shows a plain "No news yet" state; a news item has `NewsArticle` JSON-LD.
- [ ] Step 5: Pages use `revalidate = 3600`. Commit "Migrate WordPress posts, add news, events and redirects".

### Task 11: Form handling

**Files:** `src/lib/forms/{schemas,mail,guard}.ts`, `src/app/api/{visit,enquiry,application}/route.ts`, `.env.example`, `tests/unit/forms.test.ts`

**Produces:** `visitSchema`, `enquirySchema`, `applicationSchema` (Zod, shared by forms and routes); `sendMail(subject: string, fields: Record<string,string>): Promise<void>` (Nodemailer SMTP from `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, to `FORMS_TO`); `guard(req): Promise<'ok'|'bot'|'limited'>` (honeypot field `company`, Turnstile verify when `TURNSTILE_SECRET` is set, 5 requests per 10 minutes per IP). Route responses: `200 {ok:true}`, `400 {ok:false, errors}`, `429`, `502 {ok:false, message}`.

- [ ] Step 1: Tests with `sendMail` mocked: valid visit payload returns 200 and sends once; missing phone returns 400 with `errors.phone`; honeypot filled returns 200 and sends nothing; a 5,001-character message returns 400; `sendMail` rejecting returns 502 and the body does not leak the SMTP error; the sixth request from one IP in 10 minutes returns 429; when SMTP variables are unset the route returns 502 with a message telling the visitor to phone the school.
- [ ] Step 2: Fail, implement, pass. Forms show sending, sent and failed states with `role="status"` or `role="alert"`, keep the visitor's input on failure, and disable the button while sending.
- [ ] Step 3: Commit "Add form validation, spam guard and SMTP mail".

### Task 12: Performance and copy pass

**Files:** as needed; `docs/performance.md`

- [ ] Step 1: `npm run build && npm run start`, then Lighthouse mobile on `/`, `/admissions`, `/academics/primary`. Targets: LCP under 2.5 s, CLS under 0.1, total blocking time under 300 ms, SEO 100, accessibility 100. Record results in `docs/performance.md`.
- [ ] Step 2: If a target fails, apply in this order: defer the sky canvas until idle, drop to still sky at tier lite, lazy-load scenes below the fold, reduce font weights. Re-measure and record.
- [ ] Step 3: Run `scan_text.py` over `src` and fix every finding. Re-read every visible string against the humanize-output checklist and the copy self-audit in the taste skill.
- [ ] Step 4: Commit "Tune performance and copy".

### Task 13: Cross-cutting checks and deploy notes

**Files:** `tests/e2e/{no-js,reduced-motion,responsive,a11y}.spec.ts`, `README.md`, `docs/launch-checklist.md`

- [ ] Step 1: Write the tests, each looping over every published path:
  - no-js (JavaScript disabled): `h1` visible, main text length over 200 characters, every image has `alt`, nav links present.
  - reduced-motion: no element with class `pin-spacer`; canvas present; `document.documentElement` has no `lenis` class.
  - responsive (360, 390, 768, 1440 wide): `scrollWidth <= innerWidth`; on `/` the hero CTA is inside the first viewport.
  - a11y: axe-core reports no serious or critical violations.
- [ ] Step 2: Run, fix failures in the owning components, pass.
- [ ] Step 3: `README.md`: run, test, sync, content editing, environment variables. `docs/launch-checklist.md`: Vercel project on the school's account, environment variables, DNS records to change (apex and `www` only), Search Console and Bing verification, sitemap submission, spam URL removals, Google Business Profile check, results page decision still open.
- [ ] Step 4: Commit "Add no-JS, reduced-motion, responsive and accessibility checks".

---

## Amendments from the master blueprint (25 November 2026)

These override the task text above where they differ. See the spec's "Alignment with the master implementation blueprint" section.

- **Global.** Branch is `feature/website-build`. Lighthouse mobile targets: performance >= 90, SEO >= 95, accessibility >= 95. Forms use `react-hook-form` with `@hookform/resolvers` and Zod.
- **Task 2.** Header carries Apply now, Contact, Parent Portal (`https://portal.mannaacademy.sch.ng`) and Check results. Nav labels: About, Academics, School life, Admissions, News, Parents, Contact.
- **Task 3.** `NewsItem` gains `id: string`, `category: 'news'|'blog'|'announcement'`, `seoTitle?`, `seoDescription?`, `imageAlt?`; announcements gain `expires?: string` and are dropped once expired. Add `getAnnouncements()`, `getCalendar()`, `getSchoolLife()`. Pages list gains `/school-life`, `/parents`, `/academics/calendar`. `PageMeta` gains `index: boolean` (false for `/results`).
- **Task 4.** Sitemap and robots exclude pages with `index: false`; those pages emit `robots: noindex`. Security headers set in `next.config.ts` with a unit test on the header list.
- **Task 6.** No full-screen preloader. The crest draws in inside the hero without covering painted content. Drop the two preloader assertions; add: the `h1` is visible within 1 s of `domcontentloaded` with JavaScript disabled.
- **Task 8.** Add `/academics/calendar`.
- **Task 9.** Add `/school-life` and `/parents`. The application form has no file inputs.
- **Task 10.** `/news` filters by category through links (`/news?category=blog` rendered statically as `/news/category/[category]`).
- **Task 11.** Route handlers call `submitEnquiry(data)`, `submitVisit(data)`, `submitApplication(data)` in `src/lib/forms/adapter.ts`, each returning `{ ok: true; reference: string } | { ok: false; reason: 'unavailable' }`. Add `src/app/api/revalidate/route.ts`: verifies `x-manna-signature` (HMAC-SHA256 of `timestamp.eventId.rawBody` with `REVALIDATION_SECRET`), rejects timestamps older than 5 minutes and repeated event IDs, then calls `revalidateTag` for each tag in the payload. Tests: valid signature 200; bad signature 401; stale timestamp 401; replayed event ID 409; missing secret 503.
- **Task 13.** Add `.github/workflows/ci.yml` (lint, type check, unit, build, e2e on pull requests).
