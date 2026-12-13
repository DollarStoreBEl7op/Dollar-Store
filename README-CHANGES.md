# DOLLAR STORE — update notes

## Deploy (Cloudflare)
This build is served from the domain ROOT on Cloudflare (Workers Static Assets
or Pages) — all asset paths, fonts and the router base are `/...`, not
`/Dollar-Store/...`. See `CLOUDFLARE-DEPLOY.md` in this folder for the exact
steps (deploy command, custom domain, and the Supabase redirect-URL setting
you must add for the new domain).
`index.html` loads `ds-extras.css` and `ds-extras.js`; nothing else needs a build step.

## Pharaonic storefront styling
`index.html` also loads `ds-pharaonic.css` and `ds-pharaonic.js` for the gold-and-stone theme and Arabic homepage title. The homepage uses `assets/giza-night.png`; internal routes and the bottom manual-ticket guide use `assets/temple-interior.png`. The Atari SKIP / ENTER startup overlay is removed, so the storefront opens directly. A Mjolnir SVG cursor and short click-impact effect are provided for pointer interactions, with reduced-motion and touch fallbacks. Existing supported category cards are prioritized without creating unsupported routes.

The bottom guide keeps order details and any future manual payment instructions in support tickets. Checkout and payment are currently disabled in this build; the site does not collect funds or use an automatic payment gateway.

## Configure (optional) — add before the overlay script in index.html
```html
<script>window.DS_CONFIG={youtubeId:'YOUR_VIDEO_ID', creatorEndpoint:'https://…'}</script>
```
The optional video settings are unchanged. The homepage guide remains available as a built-in four-step section when no video is configured.

## Working in this build (tested in headless Chromium)
5 hero (3D coin, payment chips, 1% cashback copy, EN/AR) · 6 PiP + full-screen player · 7 The Creator ·
8 Asma Al-Husna ticker · 10 Discord link + email removed · 11 Discord/WhatsApp icons ·
1 camera-only verification on /sell (captures feed the form's own `documents` input; file picker locked).

## Needs backend / source work
2 admin role, 4 data reset, 5 real wallet credit, 9 VIP sort, 12 product gallery uploads → see BACKEND-SETUP.sql and notes.
The Supabase client in this build is disabled (`null`); connect it to see any live data.
