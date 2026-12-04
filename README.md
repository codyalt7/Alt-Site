# codyalt.com

Static site (plain HTML/CSS, no build step), deployed on Vercel.

- `/` — personal homepage
- `/construction` — contractor AI offer (`/contractors` redirects here)

## Settings
Edit `assets/config.js`:
- `calendlyUrl` — your Calendly link (embeds the calendar on /construction)
- `email` — optional public contact email

## Deploy
1. Push this folder to a GitHub repo.
2. In Vercel: Add New → Project → import the repo → Framework "Other" → Deploy.
3. Vercel → Project → Settings → Domains → add `codyalt.com` and `www.codyalt.com`, then set the DNS records Vercel shows at your domain registrar.

## Photos
Replace `assets/cody.webp` (portrait, hero) and `assets/cody-square.webp` (square, story section).
