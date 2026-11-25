# Manna Academy website: design

Date: 25 November 2026. Status: approved by the client on 25 November 2026, with the theme changed to light.

## Intent

Replace the hacked WordPress site at mannaacademy.sch.ng with a Next.js site on Vercel that a parent in Kaduna finds first on Google, remembers after one visit, and can act on (book a visit, apply, ask a question). Phoenix Information Technology wants the site to stand beside the studio sites it was modelled on, and to rank better than any other school site in the region.

The site launches with its own content. The Smart School portal is connected afterwards, without a redesign.

## Goals

- A scroll-led home page in the visual language the client approved (see "Look and motion").
- Search visibility built into every page, not added later.
- Pass Core Web Vitals on a mid-range Android phone on mobile data.
- Copy that reads as written by a person at the school.
- A content layer that can switch from local files to the portal with no page changes.

## Non-goals

- Portal integration (news feed, admissions intake, enquiries, results lookup). Separate project, next.
- Report cards and retiring the Educare plugin. Separate project, after that.
- A content management screen. Content is edited in the repo until the portal feeds it.
- Cleaning up the WordPress install.

## Anti-goals

- Motion that hides content from search engines, screen readers, or people who turn motion off.
- Invented facts: no founding year, pass rates, awards, staff names or testimonials the school has not supplied.
- Photos of identifiable pupils without recorded parental consent.
- A page that looks like a template with scroll effects added. The first three concept demos failed for this reason.

## Constraints

- Brand kit at `manna-academy-brand/` is the source for logo, colour tokens, icons (Phosphor), graphic devices and organisation facts. Manna Blue `#004396`, Manna Gold `#FEC501`, Scholar Navy `#001C4A`.
- Photos are WhatsApp-compressed, about 1,080 px on the long side. Only the 24 entries in `selects/manifest.json` whose `public_use` starts with "cleared" may be used.
- No video footage exists.
- British spelling, sentence case, no em or en dashes, the kit's banned-word list. `scan_text.py` from the kit must pass.
- Repo: github.com/Josiahemmy/ma-website (private). Host: Vercel. Domain DNS stays at HostGator; only the apex and `www` records move. Mail and `portal.` records are untouched.

## Approaches considered

1. **Rings (light, institutional).** The seal's rings carry the page on a blue and white layout in the kit's serif. Rejected by the client as not striking enough.
2. **Ribbon journey (playful, colour per stage).** Rejected for the same reason.
3. **Campus (photo-led).** Rejected. It also leans hardest on the weak photos.
4. **Night sky (after prichard.hu).** Navy page, particle cloud, heavy sans headlines, glowing media. The client called it "okay".
5. **Chosen: 4 as the base, with the signature parts of 1.** The client picked this combination. The client then asked for it in a light theme. It keeps the staging of that page and adds devices that come from Manna's own emblem, so the site does not read as a copy of the reference.

A working sketch of 4 is at `concept-preview/index.html` in the project folder (also published as a private artifact). It is a throwaway: nothing in it is reused as code.

## Look and motion

Design read: marketing site for a Nigerian-British school, for parents and prospective families, in a bright cinematic language. Dials: variance 8, motion 8, density 3.

- **Theme.** One light theme for the whole site (client decision): white and pale blue backgrounds from the kit tokens, Scholar Navy text, Manna Blue for headlines and glows, gold as the single accent. No dark mode. The scenes, motion and layout of the approved sketch carry over; only the palette is inverted. Glows become soft blue-tinted shadows, and the glass navigation and contact card become frosted white panels.
- **Type.** A heavy geometric sans for display (Outfit in the sketch; builder may propose another of the same character) and Source Sans 3 from the kit for body text. Uppercase two-tone section headlines, navy then Manna Blue. Gold marks one word in the hero.
- **Persistent layer.** A fixed canvas behind the page: faint drifting dots and one particle cloud in Manna Blue and gold on the light background that re-forms into shapes from the emblem (tilted rings, cube, star, sphere) as sections come into view.

Home page scenes, in order:

1. **Preloader.** The crest, under 1.5 s, skipped on repeat visits in the same session.
2. **Hero.** "Expanding minds" with the gold seal rings. As the visitor scrolls, the rings widen and a round window in their centre opens onto campus photos. (From concept 1.)
3. **Ring wipe.** A ring grows from the window to cover the screen and reveals the next scene. Used once more, between the stages and the photo rail. (From concept 1.)
4. **Statement.** A short paragraph about the school that fills from pale to navy word by word. (From concept 1.)
5. **Growing media card.** A glowing card grows from small to full screen, steps through campus, laboratories and library, then shrinks away.
6. **Stages.** Pinned scene. A 3D cube with a photo on each face turns one face for each of the four school stages while the headline and text change beside it. (Cube from concept 1, staging from 4.)
7. **Inside the school.** A sideways photo rail with arrow buttons and keyboard support.
8. **Admissions steps.** Pinned stepper: enquire, visit, assessment, enrol. Step text is a placeholder until the school confirms its process.
9. **News and events.** Three latest items from the content layer.
10. **Contact card.** Glass card with a visit request form and the school's phone numbers and email.

Inner pages use the same shell (sky, glass navigation pill, headline style) with lighter motion: entrance reveals and one signature scene at most per page.

Motion rules:

- GSAP with ScrollTrigger for pinned and scrubbed scenes; Lenis for smooth scrolling; CSS for hovers and simple reveals. One smooth-scroll engine only.
- Every scene has a complete static state. With JavaScript off, or with reduced motion on, all text and images are present and readable, pinned scenes become normal stacked sections, and the canvas draws one still frame.
- The canvas caps device pixel ratio at 1.5, pauses when the tab is hidden, and uses fewer particles on small screens.
- Animation code loads after first paint and never blocks the hero text.

## Pages and URLs

| URL | Purpose |
|---|---|
| `/` | Home, scenes above |
| `/about` | Story, motto, leadership, curriculum approach |
| `/academics` | Overview of the four stages |
| `/academics/prep-class-and-nursery`, `/academics/primary`, `/academics/junior-secondary`, `/academics/senior-secondary` | One page per stage |
| `/admissions` | Process, requirements, FAQ, application form |
| `/facilities` | Laboratories, library, classrooms, transport, sick bay |
| `/news` and `/news/[slug]` | News and blog posts |
| `/events` and `/events/[slug]` | Events |
| `/gallery` | Cleared photos |
| `/contact` | Enquiry form, map link, phones, email |
| `/results` | Explains how to check results and links to the current results page |
| `/privacy` | Privacy notice (text from the school) |

Every old WordPress URL gets a permanent redirect to its nearest new page. The five casino spam URLs return 410. The builder compiles the redirect list from the WordPress database dump and the live sitemap.

## Search plan

- **Rendering.** Every page is statically generated HTML with its full text in the source. Animation only changes how already-present content appears.
- **Metadata.** Unique title and description per page, canonical URLs, Open Graph and Twitter images generated per page in the brand style.
- **Structured data (JSON-LD).** `School` with address, geo coordinates, phones and opening hours on every page; `BreadcrumbList` on inner pages; `FAQPage` on admissions and stage pages; `Event` on event pages; `NewsArticle` on news posts; `WebSite` on home (no search action: site search is out of scope).
- **Local search.** Stage and admissions pages are written around what parents type: private school in Kaduna, nursery school in Sabo GRA, British curriculum school in Kaduna, and similar. Headings and FAQ questions use those phrases where they read naturally. Name, address and phone match the Google Business Profile exactly.
- **Files.** `sitemap.xml` with an image sitemap, `robots.txt`, web manifest, favicons from the kit.
- **Speed.** Targets on a throttled mobile test: LCP under 2.5 s, INP under 200 ms, CLS under 0.1. Hero text is the LCP element, not an image or the canvas. Fonts are self-hosted and preloaded. Images are served as AVIF or WebP at the sizes the kit provides.
- **Accessibility.** WCAG 2.2 AA: contrast on the light theme (gold is never used for text on white), visible focus, skip link, keyboard paths through every pinned scene, alt text from the photo manifest.
- **After launch (owner: Phoenix).** Google Search Console and Bing Webmaster verification, sitemap submission, removal requests for the spam URLs, Google Business Profile check.

## Content and data

- A typed content layer in `src/content/`: site facts (generated from the kit's `brand.py` data), pages, stages, facilities, news, events, FAQ.
- Pages read content only through functions in `src/lib/content/` (for example `getNews()`, `getEvents()`, `getStage(slug)`). Today these read local files. Later they call the portal's connection module. Page code does not change.
- Forms (visit request, enquiry, application) validate on the client and the server and post to route handlers. Until the portal is connected, each submission is emailed to info@mannaacademy.sch.ng through the school's cPanel mailbox over SMTP and the visitor sees a clear sent or failed state. Spam protection: honeypot field, rate limit, and Cloudflare Turnstile.
- Unconfirmed facts appear in the content files as `[bracketed placeholders]` and are listed in `docs/content-to-confirm.md`. Each page has a `published` flag. An unpublished page is left out of navigation, the sitemap and the build output. A build check fails production deploys only if a placeholder remains on a published page, so missing school content hides a page instead of blocking launch.

## Decisions added after the builder review (designer's calls unless marked)

- **Launch without waiting for the school.** Pages launch with draft copy written for this build, limited to what the kit's organisation facts support. The school reviews the copy before launch. Pages that cannot stand without missing facts (privacy notice, fees) stay unpublished. Home scenes that depend on unconfirmed copy (admissions steps) use generic wording that makes no factual claim.
- **Existing WordPress content.** Genuine posts and events in the WordPress database are migrated into the content files and keep working URLs through redirects. Spam posts are dropped. If fewer than three real news items exist, the home news scene is hidden until there are three.
- **Portal-shaped content types.** News and event types mirror Smart School's front CMS records (title, slug, date, body as HTML, feature image, plus venue and start and end dates for events). Bodies are sanitised HTML. News and event pages use incremental static regeneration with on-demand revalidation, so portal updates will appear without a rebuild. The application form's fields follow the portal's online admission fields.
- **Small photos.** No photo is shown sharper than its real size. In the growing media card, the photo sits at up to about 1,100 px wide over a blurred, darkened copy of itself that fills the screen. Cube faces and rail cards stay under 600 px. The Prep-class cube face uses the early years classroom photo. A photo or video shoot would replace these treatments.
- **Phones.** Core Web Vitals win over motion. Small screens get a second tier: fewer particles or a still sky, no smooth-scroll engine, shorter pins, and the cube replaced by a swipeable set of cards if the frame rate drops.
- **Credentials needed before launch:** Vercel and Cloudflare access, and the SMTP host, port and password for info@mannaacademy.sch.ng. These go in Vercel environment variables, never in the repo.

## Stack

Next.js 16 App Router, TypeScript, Tailwind CSS 4, GSAP 3 with ScrollTrigger and SplitText, Lenis, Phosphor icons, self-hosted fonts. Versions follow the kit's pinned list where it has one. The kit's reference app in `07-Website-Design-System/app` is a source for accessible components (navigation, forms, lightbox), form validation rules and the photo loader. Its light visual layer is not carried over.

## Decided by the client

- Website first, portal connection second.
- Visual direction: the prichard-style concept combined with concept 1's rings, ring wipe, word fill and cube, in light mode.
- Results checking is decided after the build. `/results` ships unpublished.
- Accounts: the school's existing paid Vercel and Cloudflare accounts (details to follow). Form mail is sent through the school's cPanel mailbox info@mannaacademy.sch.ng over SMTP.
- prichard.hu is the reference for feel.
- Top-tier search performance is a headline requirement.
- Copy must pass the humanize-output rules.

## Calls made by the designer (correct any of these)

- Outfit, or a similar heavy sans, for display type, outside the kit.
- Per-stage pages and separate `/news` and `/events` sections, for search.
- Cleared photos only; no pupil faces until the school confirms consent.
- Form submissions go by email until the portal is connected.

## Left to the builder

- Exact display typeface, type scale and spacing tokens for the light theme, with contrast checks.
- Particle counts, shape definitions and scene timings.
- Component structure, test set-up, and the redirect map.

## Needed from the school

Founding year and story, principal's welcome and portrait, stage details (ages, subjects, examinations), admissions process and requirements, fees policy for publication, office hours, privacy notice, real news and events, consent status for pupil photos, and better photography or video if a shoot is possible.

## Alignment with the master implementation blueprint

Added 25 November 2026 after the client supplied `Manna_Academy_Master_Implementation_Blueprint.docx` (version 1.0). The blueprint is the programme-level reference; this document is the website build inside it. Where the two differ, the client's direct instructions in this project win, then the blueprint, then this document.

Adopted from the blueprint:

- **Pages.** Add `/school-life` (campus and facilities, sports, arts and music, robotics, clubs, health and welfare, galleries) and `/parents` (portal link, results route, policies, downloads, announcements). `/about` covers history, mission, vision and values, leadership and "why Manna". `/academics` adds the curriculum and the academic calendar. News and media covers news, blog posts, events and announcements with category filters. Sections with no confirmed content stay hidden until the school supplies it.
- **Entry points.** Apply, Contact, Parent Portal and Check Results are reachable from the header or the mobile menu on every page.
- **No blocking intro.** The full-screen preloader from the sketch is dropped. The crest animates in as part of the hero, over content that is already painted.
- **Quality targets.** Lighthouse mobile performance 90 or higher, SEO 95 or higher, accessibility 95 or higher on the home, admissions and one stage page. WCAG 2.2 AA. Heavy pinning is off on phones and low-power devices.
- **Search hygiene.** `/results`, application tracking and any preview route are `noindex` and left out of the sitemap.
- **Forms.** React Hook Form with Zod. Submissions go through one server-side adapter per form. The adapter sends email today and will call the portal's `POST /enquiries` and `POST /admissions/apply` later. The interim application form takes no document uploads, because private files must only be stored in the portal.
- **Portal boundary, prepared now.** Content types follow the blueprint's proposed `/api/v1/public/*` projections (stable ID, slug, summary, sanitised body, ISO 8601 dates, category, featured media with alt text, SEO title and description). The site ships a `POST /api/revalidate` endpoint that checks an HMAC signature, a timestamp window and an event ID before refreshing cached pages. Server-only variables: `PORTAL_API_URL`, `PORTAL_API_SECRET`, `REVALIDATION_SECRET`.
- **Security headers.** Content Security Policy, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and frame restrictions set in `next.config.ts`.
- **Delivery.** `main` is production, `develop` is staging, work happens on `feature/*`. A GitHub workflow runs lint, type check, unit tests and end-to-end tests on every pull request.

Differences left as they are, on the client's instruction:

- The blueprint puts portal-managed content and integrated admissions in the launch scope. The client asked to build the website first and connect it afterwards, so the site launches on local content and email delivery.
- The blueprint asks for a secure legacy result route at launch. The client will decide results checking after the build.

To confirm with the school:

- The blueprint lists the stages as Crèche, Nursery, Primary and Secondary. The school's letterhead says Prep-class, Nursery, Basic 1 to 9 and SS 1 to 3. The site uses the letterhead wording.
- Cambridge status. The site makes no Cambridge claim until the school confirms it.
