# codyalt.com

Static site: plain HTML and CSS, no build step. Hosted on Vercel.

## Pages
- `/` homepage (`index.html`)
- `/ai` offer for business owners doing $5–50M (`ai/index.html`)
- `/construction` contractor version of the offer (`construction/index.html`)
- `/blog` "The Infinite Game" posts imported from the old WordPress site (`blog/`)
- `404.html` page-not-found

## Settings
- `assets/config.js` holds the Calendly link used by the booking section.
- `vercel.json` holds clean URLs and the redirects from the old WordPress addresses.

## Search and sharing
- `sitemap.xml`, `robots.txt` (search engines and AI crawlers allowed), `llms.txt` (plain-text summary for AI assistants), `blog/rss.xml`.
- Each page has its own title, description, canonical URL, share image (`assets/og/`) and schema.org data.
- If you add a blog post or page, add it to `sitemap.xml` and `llms.txt` too.

## Deploy
Vercel → Add New → Project → import this repo → Framework preset "Other", no build command → Deploy.
Then Settings → Domains → add `codyalt.com` and `www.codyalt.com` and set the DNS records Vercel shows.
Every push to `main` redeploys automatically.
