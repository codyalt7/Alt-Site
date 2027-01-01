# codyalt.com

Static site: plain HTML and CSS, no build step. Hosted on Vercel.

## Pages
- `/` homepage (`index.html`)
- `/ai` offer for business owners doing $1–50M (`ai/index.html`)
- `/construction` contractor version of the offer (`construction/index.html`)
- `/law` after-hours intake for personal injury firms (`law/index.html`, styles `assets/law.css`, script `assets/law.js`, sample call audio in `assets/law/`)
- `/blog` "The Infinite Game" posts imported from the old WordPress site (`blog/`)
- `404.html` page-not-found

## Settings
- `assets/config.js` holds the Calendly link (used by the calendar on /ai/apply for qualified applicants).
- `/ai/apply` (`ai/apply/index.html`, `assets/apply.js`): 3-step application. Qualified (timeline not "Just exploring" and budget not "Not right now"; revenue is asked but doesn't gate) sees the calendar; everyone else gets a thank-you screen. Settings at the top of `assets/apply.js`: `sheetEndpoint` (Google Apps Script web app that saves a Sheet row and emails Cody) and `formEndpoint` (Formspree, used only while `sheetEndpoint` is empty). Script source: `tools/apply-sheet.gs`.
- `/ai/booked` (`assets/booked.js`): after booking. Welcome video goes in `data-src` on `#welcome`. Add-to-calendar buttons appear when Calendly redirects here with event details.
- Short links: /x, /li, /nl redirect to /ai/apply?src=x|li|nl.
- Events: apply_start, apply_step_2, apply_step_3, apply_submit_qualified, apply_submit_review, call_booked (Vercel Web Analytics, plus gtag/dataLayer if added).
- `assets/law.js` (top of file) holds the /law form endpoint (Formspree), its Calendly link and the $1,500 monthly price used in the calculator.

## Tracking (/law)
- Events: `law_page_view`, `law_play`, `law_calc_used`, `law_form_submit`, `law_calendly_click`. Each carries the visit's UTM tags.
- Sent to Vercel Web Analytics (turn it on in the Vercel project under Analytics; custom events need a Pro plan), and to GA4 `gtag` / `dataLayer` if one is added.
- UTM tags from the email link are kept for the visit and passed into the form submission and the Calendly links.
- `vercel.json` holds clean URLs and the redirects from the old WordPress addresses.
- Browsers cache everything in `/assets/` for 7 days. When you change a CSS or JS file a page already uses, bump the `?v=` number where the page links it (for example `/assets/law.css?v=2`), or returning visitors keep the old file.

## Search and sharing
- `sitemap.xml`, `robots.txt` (search engines and AI crawlers allowed), `llms.txt` (plain-text summary for AI assistants), `blog/rss.xml`.
- Each page has its own title, description, canonical URL, share image (`assets/og/`) and schema.org data.
- If you add a blog post or page, add it to `sitemap.xml` and `llms.txt` too.

## Deploy
Vercel → Add New → Project → import this repo → Framework preset "Other", no build command → Deploy.
Then Settings → Domains → add `codyalt.com` and `www.codyalt.com` and set the DNS records Vercel shows.
Every push to `main` redeploys automatically.
