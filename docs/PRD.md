# PRD — Premium Interactive Indian Wedding Website

## 1. Vision
A luxury, custom‑designed digital Indian wedding invitation that feels like premium wedding stationery brought to life. Guests (mostly on mobile, arriving via WhatsApp) experience a ceremonial welcome, the couple's story, every celebration, a gallery, a formal invitation, ways to send love, and a portal to upload their own photos/videos directly into the couple's Google Drive.

## 2. Users
| User | Goals |
|------|-------|
| Guest (mobile, primary) | Open invite, see dates/venues, get directions, send wishes, upload photos/videos |
| Guest (desktop) | Same, plus print the formal invitation |
| Couple / owner (admin) | Configure everything in one file, receive media in Drive organised by event, review uploads |

## 3. Scope

### 3.1 Homepage (`/`)
1. **Welcome screen** — Ganesha illustration, "With the blessings of Lord Ganesha", names, date, message, animated envelope, "Open Wedding Invitation" → envelope opens, card rises, petals fall, music starts (only after the click).
2. **Hero** — large names, announcement, date, couple photo placeholder, live countdown (d/h/m/s, timezone‑aware), scroll cue, "Send Wishes on WhatsApp" CTA. Celebration state when countdown reaches zero.
3. **Our Story** — bride intro, groom intro, vertical floral timeline (how we met, journey, engagement, memories).
4. **Celebrations** — 5 themed event cards (Mehndi, Haldi, Sangeet, Wedding, Reception): description, date, start/end, venue, address, illustration, theme colours, Google Maps button.
5. **Gallery** — masonry grid, horizontal carousel, lightbox (prev/next/keyboard/swipe), captions, video placeholder. Centralised, clearly labelled placeholders.
6. **Formal Invitation** — physical‑card look, family message, floral border, print / save as PDF.
7. **WhatsApp Greetings** — "Send Your Love & Wishes ❤️": name, relationship, message, templates, live preview card, validation, `wa.me` deep link. Separate "Share Wedding Invitation" (Web Share API on mobile → WhatsApp fallback). Never claims a message was sent.
8. **Guestbook** — wishes stored in localStorage (clearly labelled demo mode) behind a `WishesStore` interface ready for Supabase.
9. **Venue** — name, address, photo placeholder, Google Maps embed, directions, parking & travel info.
10. **Closing / Footer** — thank‑you message, WhatsApp CTA, links.

Global: floating responsive navbar + mobile menu, music toggle, falling petals, scroll reveals, back‑to‑top, reduced‑motion support, elegant loader.

### 3.2 Share Memories (`/share-memories`)
"Every Picture Tells a Story". Guest name, optional phone, event select, optional access code, drag‑and‑drop + mobile picker, previews, remove, sizes, per‑file + overall progress, retry, success screen ("Your memories are now part of our story! ❤️").

**Upload architecture**
1. `POST /api/upload/verify` — checks access code + Drive configuration before the guest starts.
2. `POST /api/upload/session` — metadata only (name, event, filename, MIME, size, access code). Server validates (zod, extension/MIME/size, access code, rate limit), resolves/creates `Wedding Memories/<Event>/<Photos|Videos>`, creates a **Drive resumable upload session** with the owner's credentials (passing the browser `Origin` so Google allows the CORS PUT), and returns the session URI + an HMAC‑signed upload token.
3. Browser `PUT`s file bytes **directly to Google** in chunks (`Content-Range`), with progress, resume after interruption (`bytes */size` status query), and retry. Nothing large passes through Vercel.
4. `POST /api/upload/complete` — Drive file id + signed token; server fetches the file from Drive and verifies parent folder, size and metadata before reporting success.
5. `POST /api/upload/failure` — client reports failures; stored as small JSON records in a `_Upload Logs` Drive folder (persists across serverless instances), shown in admin.

Metadata on each Drive file: `appProperties` {guestName, event, originalName, kind, uploadedAt, guestPhone?} plus a human‑readable description.

**Dev mode**: when Drive env vars are missing, the page shows a "configuration required" notice and (only in development) offers a clearly labelled **simulation** that never says "uploaded to Google Drive".

### 3.3 Admin (`/admin/memories`)
Password login (`ADMIN_PASSWORD`) → HMAC‑signed, httpOnly, secure cookie (`ADMIN_SESSION_SECRET`), login rate‑limited. Lists Drive media under the root: filter by event, search guest, timestamps, photo/video counts, open in Drive, failure list.

## 4. Non‑functional
- Mobile‑first, no horizontal overflow, ≥44px touch targets, body text ≥ 16px.
- Performance: next/image, lazy loading, server components for static content.
- SEO: metadata, Open Graph image, semantic headings (single h1 per page).
- Accessibility: labels, focus states, aria, `prefers-reduced-motion`.
- Security: no secrets in client bundle, server‑side validation, rate limit, access code, signed tokens, no public Drive sharing.
- All content in `src/config/wedding.ts`.

## 5. Decisions
| Topic | Decision |
|-------|----------|
| Framework | Next.js (latest, App Router), TypeScript, Tailwind CSS v4 |
| Drive auth | Owner OAuth refresh token (personal Drive) — default. Service account + Shared Drive supported via `GOOGLE_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`. |
| Drive client | Direct REST via `fetch` (no `googleapis` dependency → small serverless bundle) |
| Rate limit | In‑memory sliding window per IP (best effort on serverless; upgrade path to Upstash documented) |
| Upload token | HMAC‑SHA256 signed payload binding name/size/folder/expiry |
| Guestbook | `WishesStore` interface; `LocalStorageWishesStore` now, Supabase later |
| Timezone | Event times stored as ISO with offset (`+05:30`), formatted with `Intl` in `wedding.timezone` |
| Print | `@media print` isolating the invitation card |
| HEIC | Accepted and stored as‑is (Drive previews HEIC); browser preview falls back to an icon when unsupported |

## 6. Out of scope (v1)
Persistent guestbook backend (adapter ready for Supabase), RSVP, multilingual.

## 7. Acceptance
- `npm run build` and `npm run lint` pass.
- Playwright e2e passes on mobile + desktop viewports (intro, nav, countdown, lightbox, WhatsApp URL, guestbook, upload simulation, admin auth gate, no horizontal overflow).
- Real Drive upload **must be tested by the owner with real credentials** before being called production‑ready.
