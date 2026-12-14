# Neha & Rohit — Wedding Invitation Website

A premium, interactive Indian wedding invitation built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4** and **Framer Motion**, ready for **Vercel**. Guests can open an animated envelope, follow a live countdown, explore every celebration, browse the gallery, print the formal invitation, send wishes on WhatsApp, sign the guestbook, find the venue, and **upload their photos and videos straight into the couple's private Google Drive**.

> All names, dates, venues and photos are configured in **one JSON file**: [`src/config/wedding.json`](src/config/wedding.json). No component needs to change, so the site works as a **template** for any couple.
>
> Every page, section and celebration can be switched on or off in [`src/config/features.json`](src/config/features.json) (all `true` by default). Set a flag to `false` and redeploy — the block, its menu link and footer link disappear. `pages.shareMemories: false` turns `/share-memories` into a 404.

---

## Contents

1. [Features](#features)
2. [Quick start](#quick-start)
3. [Personalising the website](#personalising-the-website)
4. [Google Drive setup (photo & video uploads)](#google-drive-setup-photo--video-uploads)
5. [Environment variables](#environment-variables)
6. [Deploying to Vercel](#deploying-to-vercel)
7. [Admin page](#admin-page)
8. [Testing](#testing)
9. [Project structure](#project-structure)
10. [How uploads work & security](#how-uploads-work--security)
11. [Guestbook: moving to Supabase](#guestbook-moving-to-supabase)
12. [Troubleshooting](#troubleshooting)

---

## Features

| Area | What guests get |
|------|-----------------|
| Welcome | Lord Ganesha blessing, floral corners, wax-sealed envelope that opens into the site, falling petals, music that starts only after the guest taps |
| Hero | Large names, date, arch-framed couple photo, live countdown (IST), "Today is the day!" celebration on the wedding day |
| Our Story | Bride & groom introductions and a floral vertical timeline |
| Celebrations | Mehndi, Haldi, Sangeet, Wedding and Reception cards, each with its own colours and illustration, Google Maps directions and **Add to Calendar** |
| Gallery | Swipeable carousel, masonry grid, lightbox (keyboard, swipe, thumbnails), video slot |
| Invitation | Formal stationery-style card with **Print / Save as PDF** |
| WhatsApp | "Send Your Love & Wishes ❤️" — templates, live preview, opens WhatsApp prefilled (the guest still taps Send); separate **Share Wedding Invitation** |
| Guestbook | Wishes saved in the guest's browser (clearly labelled demo mode), ready for Supabase |
| Venue | Map, directions, parking, travel and stay information |
| Share Memories | `/share-memories` — drag-and-drop or phone picker, previews, per-file and overall progress, resume after dropped connections, retry, success animation |
| Admin | `/admin/memories` — password-protected list of uploads with search, event/type filters, counts and failure log |
| Quality | Mobile-first, reduced-motion support, Open Graph share image, sitemap/robots, accessible forms, Playwright e2e tests |

---

## Quick start

Requirements: **Node.js 20.9+** (Node 24 recommended).

```bash
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
npm run dev                     # http://localhost:3000
```

Without Google credentials the upload page runs in a **clearly labelled development simulation** — nothing is uploaded and the UI says so.

| Script | Purpose |
|--------|---------|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run test:e2e` | Build, then run Playwright tests (mobile + desktop) |
| `npm run google:auth` | One-time Google Drive authorisation (prints refresh token + folder ID) |
| `npm run generate:placeholders` | Recreate the placeholder images |
| `npm run generate:music` | Recreate the placeholder background music |

---

## Personalising the website

### Using this as a template for another couple

All site content is in three JSON files:

| File | What it controls |
| --- | --- |
| [`src/config/wedding.json`](src/config/wedding.json) | Every text and detail: names, parents, bios, story/memories, quotes, events, dates, venues, addresses, map links/coordinates, gallery captions, invitation wording, WhatsApp number & templates, RSVP, live stream, music, section headings, upload page copy, SEO |
| [`src/config/translations.hi.json`](src/config/translations.hi.json) | Hindi text, keyed by the exact English text. Add an entry for each new English string. Anything missing shows in English |
| [`src/config/features.json`](src/config/features.json) | On/off switches for pages, sections and events |

Steps: copy the repo, edit the three JSON files, replace the photos in `public/images` and the music, then deploy. Build-time checks in [`src/config/wedding.ts`](src/config/wedding.ts) stop the build with a clear message if required fields (names, dates, event ids) are invalid. `uiText` in `wedding.json` can rename any built-in button or label, e.g. `{ "Get Directions": "Directions" }`.

Key fields in `wedding.json`:

- **Couple** — names, parents' line, short bios, portrait paths.
- **Dates** — ISO strings with offset, e.g. `"2027-02-14T18:30:00+05:30"`. `weddingDate` drives the countdown; `timezone` (default `Asia/Kolkata`) controls how every time is displayed, so all guests see the same local wedding time.
- **Events** — name, tagline, description, start/end, venue, dress code and theme colours.
- **Venue** — address, `mapsQuery` (used for directions and the embedded map), parking/travel/stay text.
- **WhatsApp** — `phoneNumber` in international format, digits only (e.g. `919876543210`). ⚠️ The current number is a dummy.
- **Greeting templates, share message, guestbook samples, closing message, SEO text.**
- **Upload limits** — `uploads.maxPhotoSizeMB`, `maxVideoSizeMB`, `maxFilesPerBatch`, `concurrency`, rate-limit window.

> The dates, venues, bios, story and parents' details are still **sample content** — replace them with your real details.

### Photos

Placeholders live in `public/images/{couple,gallery,venue}` and are clearly labelled "Photo placeholder". To use real photos:

1. Add JPG/WEBP files, e.g. `public/images/couple/hero.jpg`.
2. Update `src`, `width` and `height` in the config and remove `placeholder: true`.

`next/image` resizes, lazy-loads and serves AVIF/WEBP automatically.

### Music & video

- Replace `public/music/wedding-theme.wav` (an original, royalty-free placeholder) with your own **licensed** song and update `music.src`.
- For the pre-wedding film set `gallery.video` to `{ kind: "youtube", youtubeId: "…" }` or `{ kind: "file", src: "/videos/film.mp4" }`.

---

## Google Drive setup (photo & video uploads)

Uploads go directly from the guest's browser into **your** Google Drive. Large videos never pass through Vercel. Your credentials stay on the server.

### 1. Create a Google Cloud project

1. Open <https://console.cloud.google.com/> and create a project (e.g. "Neha Rohit Wedding").
2. **APIs & Services → Library → Google Drive API → Enable.**

### 2. Configure the OAuth consent screen

1. **APIs & Services → OAuth consent screen** (Google Auth Platform → Branding/Audience).
2. User type **External**, app name "Wedding Memories", your email as support and developer contact.
3. **Scopes:** add `https://www.googleapis.com/auth/drive.file`.
4. **Publishing status:** click **Publish app** ("In production").
   > ⚠️ If the app stays in **Testing**, Google expires the refresh token after **7 days** and uploads will stop. `drive.file` is a non-sensitive scope, so publishing doesn't need Google verification for your own use.

### 3. Create OAuth credentials

1. **APIs & Services → Credentials → Create credentials → OAuth client ID.**
2. Application type **Web application**.
3. **Authorized redirect URI:** `http://localhost:53682/oauth2callback`
4. Copy the **Client ID** and **Client secret** into `.env.local`:

```env
GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxx
GOOGLE_REDIRECT_URI=http://localhost:53682/oauth2callback
```

### 4. Authorise your Drive (one time)

```bash
npm run google:auth
```

Sign in with the Google account that should **own** the wedding photos and approve. The script:

- creates `Wedding Memories/` with `Mehndi, Haldi, Sangeet, Wedding, Reception, Other` → each with `Photos/` and `Videos/`;
- prints `GOOGLE_REFRESH_TOKEN` and `GOOGLE_DRIVE_ROOT_FOLDER_ID`.

Add both to `.env.local` (and later to Vercel). The app recreates any missing folder automatically.

> The default `drive.file` scope only lets the app see files and folders **it created** — not the rest of your Drive. Let the script create the root folder; a folder you made by hand won't be visible unless you run `npm run google:auth -- --full` (full Drive scope).

### 5. Secrets for signing and admin

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

```env
APP_SECRET=<the generated value>
ADMIN_PASSWORD=<choose a strong password>
WEDDING_UPLOAD_ACCESS_CODE=SHAADI2027    # optional; print it on your invitation
```

Restart `npm run dev`. The simulation banner disappears and uploads go to Drive.

### Alternative: Google Workspace Shared Drive

1. Create a **service account** in Google Cloud and download its JSON key.
2. Add the service account email as **Content manager** of a Shared Drive and create a `Wedding Memories` folder there.
3. Set `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (with `\n` line breaks) and `GOOGLE_DRIVE_ROOT_FOLDER_ID`. When these are set they're used instead of OAuth.

> Service accounts can't upload into a personal "My Drive" (they have no storage quota) — use OAuth for personal Gmail accounts.

### ✅ Test with a real account before the wedding

The upload pipeline is covered by automated tests against a **mock** Drive server, but it has **not yet been tested against a real Google account**. Before sharing the link:

1. Upload a photo and a large video (>100 MB) from an Android phone and an iPhone.
2. Check they appear in `Wedding Memories/<Event>/Photos|Videos` with the guest name in the file description.
3. Sign in to `/admin/memories` and confirm they're listed.

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Recommended | Public URL, e.g. `https://neha-weds-rohit.vercel.app` (share links, Open Graph). Falls back to Vercel's production URL. |
| `GOOGLE_CLIENT_ID` | OAuth | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth | OAuth client secret |
| `GOOGLE_REDIRECT_URI` | Setup only | Used by `npm run google:auth` |
| `GOOGLE_REFRESH_TOKEN` | OAuth | From `npm run google:auth` |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Yes | The `Wedding Memories` folder ID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Shared Drive | Alternative to OAuth |
| `APP_SECRET` | Yes | ≥ 32 random characters; signs upload tokens and admin sessions |
| `ADMIN_PASSWORD` | For admin | ≥ 8 characters |
| `WEDDING_UPLOAD_ACCESS_CODE` | Optional | Guests must enter it to upload (case-insensitive) |
| `UPLOAD_SIMULATION` | Dev/test only | `true` allows the labelled simulation in a non-production build; ignored on Vercel production |

Invalid or missing variables never crash the site: the upload page shows "Uploads are opening soon" in production, and lists exactly what's missing in development.

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. In Vercel: **Add New → Project → Import** the repository. The framework is detected automatically (build `next build`, Node 20+).
3. **Settings → Environment Variables:** add every variable from the table above for **Production** (and Preview if you want uploads there).
4. **Deploy.** After the first deploy set `NEXT_PUBLIC_SITE_URL` to your final domain and redeploy (environment changes need a redeploy).
5. Optional: **Settings → Domains** to add a custom domain.

Checklist after deploying:

- [ ] Open the site on a phone from a WhatsApp link — the preview card shows the names and date.
- [ ] The WhatsApp greeting opens a chat with the right number.
- [ ] Upload a test photo + video (see "Test with a real account").
- [ ] `/admin/memories` asks for the password and lists the test files.
- [ ] Delete the test files from Drive.

> File bytes go directly to Google, so Vercel's serverless functions only exchange small JSON messages — this works on the free plan.

---

## Admin page

`/admin/memories` (linked nowhere publicly; protected by real authentication, not by hiding the URL):

- Password login → signed, `httpOnly`, `SameSite=Strict` session cookie (12 h). Changing `ADMIN_PASSWORD` signs everyone out.
- Login attempts are rate-limited.
- Shows photo/video/guest counts, total size, search by guest or file name, filter by event and type, upload time, an **Open** link to each file in Drive, and failed uploads reported by guests.

---

## Testing

```bash
npm run lint
npm run typecheck
npm run test:e2e
```

The Playwright suite (`e2e/`) runs on **mobile (Pixel 7)** and **desktop** against a production build connected to [`e2e/mock-drive-server.mjs`](e2e/mock-drive-server.mjs) — a local mock of Google's OAuth and Drive APIs. It covers:

- welcome envelope, returning-visitor skip, live countdown, navigation, no horizontal overflow
- event links, gallery lightbox, print isolation, Open Graph image, 404 page
- WhatsApp validation and the exact `wa.me` message, invitation sharing, guestbook persistence
- **uploads**: client and server validation, access code, folder organisation, a multi-chunk video, **resuming after a dropped connection**, duplicate warning
- **API security**: cross-site requests, forged tokens, unfinished uploads never reported as success
- **admin**: login protection, listing, filters, sign out

Tests use the locally installed Google Chrome. To use Playwright's bundled browser instead: `npx playwright install chromium` and set `PW_CHANNEL=chromium`.

---

## Project structure

```
src/
  app/
    page.tsx                  homepage (all sections)
    share-memories/page.tsx   upload portal
    admin/memories/page.tsx   protected admin
    api/upload/{verify,session,complete,failure}/route.ts
    api/admin/{login,logout}/route.ts
    opengraph-image.tsx  icon.svg  robots.ts  sitemap.ts  not-found.tsx  error.tsx
  components/
    intro/         WelcomeScreen, EnvelopeAnimation
    layout/        Navbar, Footer, FloatingControls (music, back-to-top)
    sections/      Hero, Countdown, OurStory, EventSection/Card, Gallery, InvitationCard,
                   WhatsAppGreetings, ShareInvitation, Guestbook/WishesSection, VenueSection
    uploads/       WeddingUploadForm, FileDropzone, FilePreview, UploadProgress, UploadSuccess
    admin/         AdminLogin, AdminDashboard
    animations/    FlowerPetals, ScrollReveal
    illustrations/ Ganesha, FloralCorner, Lotus/Rose/Marigold, EventIllustration, Mandala, dividers
    ui/            Button, SectionHeading, ImagePlaceholder, WhatsAppIcon
  config/wedding.json          ← all wedding content (template)
  lib/
    google-drive.ts            Drive REST client (server only)
    upload-security.ts         rate limiting, access code, signed tokens, origin checks, admin session
    upload-validation.ts       file types/sizes/names (shared client + server)
    upload-client.ts           browser resumable upload engine
    env.ts                     environment validation
    date-utils.ts  whatsapp.ts  wishes-store.ts  site.ts  utils.ts
  types/                       wedding.ts, upload.ts
scripts/                       google-auth, placeholder & music generators
e2e/                           Playwright specs + mock Drive server
docs/                          PRD.md, TRACKER.md
```

---

## How uploads work & security

1. The guest picks files; the browser checks type and size for instant feedback.
2. For each file the browser calls `POST /api/upload/session` with **metadata only**. The server re-validates everything (extension ↔ MIME type, size limits, name, event), checks the **access code**, applies **per-IP rate limits** and an **Origin check** (CSRF protection), finds or creates `Wedding Memories/<Event>/<Photos|Videos>`, and asks Google for a **resumable upload session** bound to that single file.
3. The browser uploads the bytes **directly to Google** in 8 MiB chunks with live progress. If the connection drops it waits for the network, asks Google how much arrived and **resumes**; failed files can be retried.
4. The browser calls `POST /api/upload/complete`. The server checks with Drive that the file exists, is in the expected folder, has the expected size and carries the upload's secret nonce. **Only then** does the guest see success.
5. Failures are reported to `POST /api/upload/failure` and stored as small log files in `Wedding Memories/_Upload Logs` for the admin page.

Also:

- Google credentials and refresh tokens are **only** read on the server and never sent to the browser.
- No file or folder is ever shared publicly; only the Drive owner can see uploads.
- File names are sanitised and prefixed with a timestamp and guest name; guest name, phone (optional), event, original filename, type and timestamp are stored as Drive `appProperties` and in the file description.
- The same file can't be re-uploaded accidentally from the same device (the guest can override).
- HEIC/HEIF photos are stored as-is — Google Drive and Google Photos preview them natively.
- Rate limiting is in-memory per server instance (best effort on serverless). For stricter limits, swap `rateLimit()` in `src/lib/upload-security.ts` for Upstash Redis or Vercel KV.

---

## Guestbook: moving to Supabase

The guestbook uses the `WishesStore` interface in [`src/lib/wishes-store.ts`](src/lib/wishes-store.ts). The current `LocalStorageWishesStore` keeps wishes in each guest's own browser and the UI labels it as a demo. To make wishes permanent and visible to everyone:

1. Create a Supabase project and a table:
   ```sql
   create table wishes (
     id uuid primary key default gen_random_uuid(),
     name text not null check (char_length(name) between 2 and 60),
     relationship text check (char_length(relationship) <= 60),
     message text not null check (char_length(message) between 5 and 500),
     created_at timestamptz not null default now()
   );
   alter table wishes enable row level security;
   create policy "read" on wishes for select using (true);
   create policy "insert" on wishes for insert with check (true);
   ```
2. Implement `SupabaseWishesStore` (`kind: "remote"`) with `list()` / `add()` using `@supabase/supabase-js`.
3. Return it from `getWishesStore()` when `NEXT_PUBLIC_WISHES_BACKEND=supabase`, and add moderation as needed.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Upload page says "Uploads are opening soon" | A Drive variable is missing or invalid. Run locally with the same values — the development page lists exactly what's wrong. |
| `invalid_grant` / uploads stopped after a week | The OAuth app is still in **Testing**. Publish it and run `npm run google:auth` again. |
| "Upload folder not found" | The root folder was deleted, or created by hand while using `drive.file`. Remove `GOOGLE_DRIVE_ROOT_FOLDER_ID` and rerun `npm run google:auth`. |
| WhatsApp opens but says the number is invalid | Set `whatsapp.phoneNumber` to country code + number, digits only. |
| Old names/photos in a WhatsApp preview | WhatsApp caches link previews; new shares of the link pick up changes after a while. |
| Build fails fetching Google Fonts behind a corporate proxy | Run with `NODE_OPTIONS=--use-system-ca` (Node 22.15+/24) so Node trusts your system certificates. Vercel builds aren't affected. |
| Music doesn't play | Browsers only allow audio after a tap — it starts when the invitation is opened. Use the music button bottom-left. |

---

Made with ❤️ for Neha & Rohit.
