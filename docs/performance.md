# Performance

Targets from the design and the master blueprint: Lighthouse mobile performance 90 or higher, SEO 95 or higher, accessibility 95 or higher; LCP under 2.5 s, INP under 200 ms, CLS under 0.1.

## Status

- **SEO:** met in local runs (100 on mobile).
- **Accessibility:** met in local runs (100 on mobile after the contrast fixes).
- **CLS:** met in every run (0).
- **Performance:** not verified. Local scores were 30 to 47, but the machine they ran on cannot give a fair reading (see below). This has to be measured on the Vercel preview before launch.

## Local measurements, 25 November 2026

Lighthouse 12.8.2 against `next start` on the build machine.

| Page | Preset | Performance | Accessibility | SEO | LCP | Blocking time | CLS |
|---|---|---|---|---|---|---|---|
| Home | mobile, before changes | 32 | 96 | 100 | 9.4 s | 9,470 ms | 0 |
| Admissions | mobile, before changes | 37 | 96 | 100 | 7.3 s | 3,550 ms | 0 |
| Primary | mobile, before changes | 36 | 96 | 100 | 6.6 s | 3,560 ms | 0 |
| Home | mobile, after changes | 30 | 100 | 100 | 7.5 s | 2,290 ms | 0 |
| Primary | mobile, after changes | 35 | 100 | 100 | 7.0 s | 2,250 ms | 0 |
| Home | desktop, after changes | 47 | 96 | 92 | 3.0 s | 680 ms | 0 |

The admissions run after the changes failed inside Lighthouse and gave no result. The two desktop findings (an unknown line in `robots.txt`, and dimmed text in the admission steps) were fixed after that run and have not been measured again.

## Why these numbers cannot be trusted

- The machine was running other builds at the same time. Lighthouse's own benchmark index was 400 to 620; a typical development machine scores above 1,500. Mobile runs then apply a further four-times CPU slowdown.
- Kaspersky on this machine injects a 233 KB script into every page it loads. Lighthouse counted it as render-blocking (1.8 s) and as page weight.
- The local server took up to 1.8 s to answer the first request while the machine was busy.
- The brand kit's much lighter reference site scored 51 on the same machine.

## What was changed

- Phones and low-memory devices download no animation library. GSAP and Lenis load on desktops only.
- On phones the particle cloud moves only while it changes shape, then rests. It no longer redraws every frame.
- The three forms, and the validation library they need, load when the visitor scrolls near them.
- The particle canvas starts after the browser is idle, so it does not compete with the first paint.
- The hero headline is plain server-rendered text and animates with transform only, so it is painted on the first frame.
- Photos are served as AVIF or WebP at 400 px and 800 px, with width and height set.

## Next levers, if the Vercel measurement is still short

1. Hydrate the home page's lower scenes only when they come near the viewport.
2. Replace the particle canvas with a still image on phones.
3. Drop one of the three display font weights.
4. Remove the frosted-glass blur from the header on phones.

## How to measure

Use PageSpeed Insights on the Vercel preview address for `/`, `/admissions` and `/academics/primary`, and record the results in this file. For a local run without antivirus interference, use a clean browser profile on a quiet machine:

```
npm run build && npm run start
npx lighthouse http://localhost:3200/ --only-categories=performance,accessibility,best-practices,seo
```
