# Maison L — website

Site for **Maison L**, a Lebanese restaurant at 324 rue Léon Gambetta, Lille. Built with Next.js 16 (App Router, React 19), TypeScript strict, Tailwind v4, Motion, Lenis and Zod, using pnpm and Biome.

Two pages: Home (hero, signatures, Infos with map and contact) at `/`, and La Carte at `/menu`; plus the legal notice at `/mentions-legales`, linked at the bottom of every page. The site is in French; the **FR · EN** buttons in the top bar switch the text in place, without changing the URL. The choice is remembered in a small `lang` cookie that is only set when a visitor clicks EN (no trackers, no analytics, so no cookie banner). Pages are rendered per request because they read that cookie. The "Infos" link in the top bar scrolls to the last section of the home page. If analytics are added later, use a cookieless tool (e.g. Cloudflare Web Analytics or Plausible) and update the legal notice (`legal` in `src/i18n`).

## Run it

```bash
pnpm install
```

```bash
pnpm dev
```

Opens on http://localhost:3000. Production build:

```bash
pnpm build && pnpm start
```

Requires Node ≥ 22.18. The asset scripts are plain `.ts` files run by Node's built-in type stripping.

### Quality gates

```bash
pnpm typecheck && pnpm lint && pnpm test
```

```bash
pnpm build && pnpm e2e
```

- **Playwright + axe** run against the production build on port 3300. The flows are home/hero, `/menu` with its category tabs, the language switch, reservation links, and the mobile overlay and photo sheet. First run needs `pnpm exec playwright install chromium`.
- `pnpm screens` takes full-page screenshots at 390, 768, 1280 and 1920 (plus reduced motion) into `reports/screens/`. It needs `pnpm start --port 3200` running.
- `node scripts/lighthouse.ts http://localhost:3200 3` runs Lighthouse mobile and takes the median of 3 runs. Reports go to `reports/`.

## Edit content

Everything editable is plain data; components never hard-code facts.

| What | File | Notes |
|---|---|---|
| Address, phones, hours, socials, rating, legal | `src/config/site.ts` | Uncertain fields carry `confirmed: false`. The hours drive the live "CE SOIR · 19H – 23H" line (Europe/Paris). |
| Menu | `content/carte.json` | Dishes, prices (in cents; none shows "Prix sur place"), extras, allergens, photos and translations. The restaurateur edits it in Locabey Editor: see below. Checked at build time by `src/content/menu-schema.ts`. |
| Signatures | `"featured": true` in `content/carte.json` | Shown on the home page, in the order of the menu. A signature must have a photo, or the build fails. |
| Copy, FR / EN | `src/i18n/fr.ts`, `src/i18n/en.ts` | `*word*` renders the italic serif word. The EN dictionary is type-checked against the FR one. |
| Photo ↔ dish mapping | `src/content/photo-map.ts` | See below. |

Open questions for the restaurant are listed in [`docs/CONTENT_TO_CONFIRM.md`](docs/CONTENT_TO_CONFIRM.md).

### The menu is edited in Locabey Editor

The restaurateur changes the dishes in Locabey Editor, https://editor.locabey.com (repo `HadyCloud/locabey-editor`, which owns the format of the file). Each publication is a commit here, so Cloudflare redeploys the site.

- The editor only writes `content/carte.json` and `public/carte-photos/`: the photos it sends, and `version.json`, which tells it that a publication is online.
- `content/carte.json` can still be edited by hand: the editor starts again from what is on GitHub. Categories are managed this way, as well as what only this site knows (`site`: pieces, diets, photo on the home page).
- A text without an up-to-date translation is shown in French. Dishes with `"hidden": true` and empty categories are not shown.
- The allergens a dish lists show as icons under it, and with their names at the end of the menu. Icons and names are in `src/content/allergens.ts`, the same file as in the editor.
- `content/carte-pdf.css` is the look of the menu the restaurateur prints from the editor (its `docs/carte-pdf.md`). The site does not use it.
- No test may name a real dish: they use `tests/carte-fixture.ts`, or read the file.

## Add photos or a new video — `pnpm assets`

Raw sources stay local and are gitignored (`photos/`, `photos-online/`, `video/`). Processed files live in `public/`.

1. Drop photos into `photos/` (jpg, png, webp, heic; any names) or a single video into `video/` (mp4, mov or webm).
2. For each new photo, add an entry in `src/content/photo-map.ts`: `kind`, `itemIds`, `confidence`, `focalPoint`, `usage`, `alt`, `process: true`. To show it on the home page, give its id to a signature in `content/carte.json` (`site.homePhoto`).
3. Run:

   ```bash
   pnpm assets
   ```

   It runs these steps in order; each can also be run on its own (`pnpm assets:photos`, `assets:video`, `assets:map`, `assets:og`):

   - **photos.** Inventory and the house grade (slightly desaturated, cooler, deeper blacks). AVIF and WebP at 480/960/1600/2400 (never upscaled), a focal square thumbnail and an LQIP. EXIF and GPS are stripped. Writes `src/content/generated/images.ts`.
   - **video.** Backs up the original to `video/original/`, removes audio, outputs 24 fps at 0.92 saturation, and crossfades the loop point by 0.6 s.
     - Encodes H.264 (CRF stepped down until under 6 MB / 2.5 MB) and two-pass VP9, at 1080 and 720.
     - Writes the poster `hero-poster[-960].{avif,webp,jpg}`, each under 150 KB.
     - To choose another poster frame, look at `.cache/video/poster-candidates.jpg` and run `node scripts/video.ts --poster=<seconds>`.
   - **map.** Static street plan in the brand greens from OpenStreetMap, written to `public/images/plan-gambetta.svg`. It keeps the previous file if OSM is unreachable.
   - **og.** `public/og.jpg`, rendered with the real fonts.
   - **docs.** Regenerates `docs/PHOTO_MAP.md` with thumbnails.

Missing shots and their ideal framing: [`docs/PHOTO_REQUEST.md`](docs/PHOTO_REQUEST.md). Until they exist, intentional placeholders render (tonal green block, "PHOTO · …" caption).

## QR code of the menu — `pnpm assets:qr`

Files in `brand/qr/`. The code opens `https://restaurantmaisonl.fr/menu`, so it follows every change of the menu.

- `qr-carte.svg` / `.png`: the code in the frame of the logo, on the brand green.
- `qr-carte-simple.svg` / `.png`: the code alone, for another document. Keep the beige margin around it.

Print them at least 3 cm wide. Once they are printed, `/menu` must keep working on this domain.

## Deploy on Cloudflare Workers

The site runs on Cloudflare Workers through [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) (config: `wrangler.jsonc`, `open-next.config.ts`, `public/_headers`).

1. Push the repo to GitHub and create the Worker from it (Workers & Pages → Create → Import a repository). The Worker name must be `maison`, as in `wrangler.jsonc`.
2. Build settings:
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Non-production branches (preview): `npx opennextjs-cloudflare upload`
3. Variables (see `.env.example`) are optional: the defaults below are the live values. They are inlined at **build** time, so an override must be a build variable (Settings → Build → Variables and secrets); the Worker's runtime "Variables and Secrets" have no effect on them:
   - `NEXT_PUBLIC_SITE_URL`: the site's domain (canonical URLs, sitemap, OG). Defaults to `https://restaurantmaisonl.fr`, where the site is live.
   - `NEXT_PUBLIC_RESERVATIONS_URL`: base URL of the reservations platform (repo `HadyCloud/reservations`). Defaults to the live platform, `https://reservations.hadyjomaa0.workers.dev`; override it to point to another one, e.g. a local platform when running the e2e tests. The home page shows its booking form (section `#reserver`, before "Infos"), and every booking button leads to it: "Réserver" in the top bar, "Réserver une table" (hero), "Réserver en ligne" and "Réserver" in the "Privatisation ou réservation" block (Infos). The platform only shows the form on the addresses declared for Maison L in its admin.
   - `RESERVATION_URL`: an external booking link. Unused while the reservations platform is configured.
4. Add the custom domain under Settings → Domains & Routes.

Local checks: `pnpm cf:preview` builds and serves the site in the Workers runtime (workerd) on <http://localhost:8787>; `pnpm cf:deploy` deploys from your machine (after `pnpm exec wrangler login`).

Committed assets (`public/images`, `public/video`, `public/og.jpg`) are already processed, so the build never runs ffmpeg or sharp. Re-run `pnpm assets` locally and commit when photos or the video change.

Static files bypass `next.config.ts` `headers()` on Cloudflare, so their caching and security headers live in `public/_headers`. Keep the two in sync.

## Docs

- [`docs/PLAN.md`](docs/PLAN.md): architecture plan.
- [`docs/COMPONENTS.md`](docs/COMPONENTS.md): what came from 21st.dev Magic and what was changed.
- [`docs/PHOTO_MAP.md`](docs/PHOTO_MAP.md), [`docs/PHOTO_SOURCES.md`](docs/PHOTO_SOURCES.md), [`docs/PHOTO_REQUEST.md`](docs/PHOTO_REQUEST.md): photos.
- [`docs/CONTENT_TO_CONFIRM.md`](docs/CONTENT_TO_CONFIRM.md): everything to validate with the restaurant.
