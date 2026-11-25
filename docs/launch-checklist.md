# Launch checklist

Work through this in order. Nothing here has been done yet.

## Before the domain moves

- [ ] The school has reviewed the draft copy and `docs/content-to-confirm.md`.
- [ ] Decide where parents check results once WordPress is no longer at the main address. The blueprint proposes a restricted address such as `legacy.mannaacademy.sch.ng`. Until this is decided, moving the domain takes the current results page offline.
- [ ] Back up the WordPress files and database, and confirm the backup restores.
- [ ] Import the repository into the school's Vercel account. Framework preset: Next.js. Node 22.
- [ ] Set the environment variables in Vercel for Production and Preview: `NEXT_PUBLIC_SITE_URL`, the five SMTP values, the two Turnstile keys and `REVALIDATION_SECRET`.
- [ ] Create the Turnstile widget in the school's Cloudflare account for `mannaacademy.sch.ng` and `www.mannaacademy.sch.ng`.
- [ ] Send a test from each form on the Vercel preview address and confirm it arrives at info@mannaacademy.sch.ng with a reference.
- [ ] Run PageSpeed Insights on the preview address for the home, admissions and one stage page. Record the results in `docs/performance.md`. The performance target is not yet verified.
- [ ] Check the site on a real Android phone and an iPhone.
- [ ] Run a screen reader pass (NVDA or VoiceOver) over the home page and the application form.

## Moving the domain

- [ ] In the DNS zone at HostGator, change only the records for the bare domain and `www` to the values Vercel shows. Leave `portal`, the mail (MX) records and every TXT record as they are.
- [ ] Add both names in Vercel and wait for the certificates.
- [ ] Open `https://www.mannaacademy.sch.ng/about-us/` and confirm it lands on `/about` in one step.
- [ ] Open one spam address from `gone.json` and confirm it answers 410.
- [ ] Confirm email to and from info@mannaacademy.sch.ng still works.
- [ ] Confirm `portal.mannaacademy.sch.ng` still loads.

## In the first week

- [ ] Verify the site in Google Search Console and Bing Webmaster Tools. Submit `https://www.mannaacademy.sch.ng/sitemap.xml`.
- [ ] In Search Console, request removal of the five spam addresses.
- [ ] Check that the Google Business Profile shows the same name, address and phone number as the site.
- [ ] Watch the Vercel logs for `[forms] delivery failed` and for 404s on addresses that should redirect. Add any missing ones to `redirects.json`.
- [ ] Change the WordPress passwords and take the old install offline once nothing depends on it.
