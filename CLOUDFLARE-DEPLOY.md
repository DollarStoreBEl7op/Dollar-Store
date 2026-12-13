# DOLLAR STORE — deploy on Cloudflare

This folder is a **pre-built static website** (no build step, no source code).
It was originally built for GitHub Pages under a `/Dollar-Store/` sub-path;
it has been converted to run from the **root of your domain** on Cloudflare:

- Every asset/font/image path is now root-relative (`/assets/...`, `/fonts/...`).
- The React Router base is `/` (it was `/Dollar-Store/`).
- Lazy-loaded page chunks, the logo/brands images and the password-reset
  redirect all resolve from the root.
- The GitHub Pages `404.html` redirect hack was removed: Cloudflare serves
  the app shell (`index.html`) at the requested URL for SPA routes
  (`/store`, `/product/...`, `/login`, `/admin`, ...), and the app renders
  its own Not Found page for unknown routes.
- Old `/Dollar-Store/...` links redirect to the same path at the root
  (see `_redirects`).

> **Deploy the contents of THIS folder** (the folder containing
> `index.html`, `wrangler.toml`, `_headers`, `_redirects`).
> Do not upload the parent folder — that would put the site under
> `/Dollar-Store-main/` instead of `/`.

## Option A (recommended) — Cloudflare Workers Static Assets, via Wrangler

Requires Node.js. From this folder:

```powershell
npx wrangler login
npx wrangler deploy
```

`wrangler.toml` is already configured (`name = "dollar-store"`,
SPA fallback on). Wrangler gives you a `https://dollar-store.<account>.workers.dev`
URL. Files listed in `.assetsignore` (e.g. `BACKEND-SETUP.sql`, this guide,
`wrangler.toml`) are **not** uploaded as public website files.

To update the site later, just run `npx wrangler deploy` again from this folder.

## Option B — Cloudflare Pages (dashboard drag-and-drop or CLI)

**Dashboard:** Cloudflare dashboard → Workers & Pages → Create → Pages →
Upload assets. Upload a ZIP of **the contents of this folder**, then deploy.

> ⚠️ The dashboard uploads everything in the ZIP. Either delete
> `BACKEND-SETUP.sql` and the `*.md` notes from the ZIP first, or accept
> that they will be publicly reachable at `/BACKEND-SETUP.sql` etc.
> (They contain no keys/secrets, but `BACKEND-SETUP.sql` does mention an
> admin email address.) Option A avoids this via `.assetsignore`.

**CLI:**

```powershell
npx wrangler pages deploy . --project-name=dollar-store
```

(Same note as above applies to the CLI: Pages serves every file in this
folder, including `BACKEND-SETUP.sql` and the `*.md` notes. Remove them
before deploying if you don't want them public — keep local copies.
Option A excludes them automatically via `.assetsignore`.)

Pages automatically serves the SPA shell for client-side routes because
this folder has no top-level `404.html` — do not add one back.

## Custom domain

- **Workers (Option A):** dashboard → Workers & Pages → `dollar-store` →
  Settings → Domains & Routes → Add custom domain (or a route such as
  `example.com/*`). If your DNS zone is on Cloudflare this is one click.
- **Pages (Option B):** project → Custom domains → Set up a custom domain.

## ⚠️ Required: tell Supabase about the new domain

Password-reset emails and auth redirects use your live origin
(e.g. `https://your-domain.com/reset-password`), but Supabase only
honours redirect URLs in its allow-list — otherwise it falls back to the
old Site URL.

In Supabase → **Authentication → URL Configuration**:

- **Site URL:** `https://your-domain.com`
- **Redirect URLs:** add `https://your-domain.com/**`
  (and the same for `https://dollar-store.<account>.workers.dev/**` /
  your `*.pages.dev` URL if you use those).

Without this, password-reset and email-confirmation links will land on
the wrong site. The Supabase URL + public anon key live in `config.js`
at the site root — keep the values there current.

## Verify the deployment

1. Open your domain: the storefront should load with no blank screen.
2. Refresh/deep-link a route such as `/store` or `/login` directly —
   it should reload the app on that route, not a 404 and not the home page.
3. Open `https://your-domain.com/ds-check.html` — it checks that
   `config.js`, the Supabase chunk, your key and the Supabase project
   are all reachable. Fix the first ✘ it reports, if any.
4. Hard-refresh (Ctrl+Shift+R) once after the first deploy if you
   previously visited the GitHub Pages version.

## Notes

- **Caching:** `/assets/*` files have content-hashed names and are cached
  for a year (`_headers`); `index.html`, `config.js` and the `ds-*.js/css`
  overlay files are revalidated on every visit, so updates appear
  immediately. If you edit a `ds-*.js/css` file, bump its `?v=N` query
  string in `index.html` (some files already use one).
- **File sizes:** a few homepage images/GIFs are large
  (`assets/moon-earth.gif` ~16 MB, `space-stars.gif` ~5 MB, hero PNGs
  ~3 MB each). All are under Cloudflare's 25 MiB per-file limit, but
  they make the first homepage load slow on mobile — compress/replace
  them if speed matters.
- **No backend on Cloudflare:** this site is 100 % static HTML/JS/CSS.
  Data, auth and storage come from Supabase (see `BACKEND-SETUP.sql`);
  checkout/payments remain disabled in this build, as before.
