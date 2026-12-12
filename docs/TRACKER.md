# Development Tracker

Status legend: ⬜ todo · 🟨 in progress · ✅ done · ⚠️ needs owner action

## Phase 0 — Planning
| # | Task | Status |
|---|------|--------|
| 0.1 | PRD | ✅ |
| 0.2 | Tracker & plan | ✅ |

## Phase 1 — Foundation
| # | Task | Status |
|---|------|--------|
| 1.1 | Scaffold Next.js + TS + Tailwind + ESLint | ✅ |
| 1.2 | Dependencies (framer-motion, lucide-react, react-hook-form, zod) | ✅ |
| 1.3 | Design system (palette, fonts, textures, utilities) | ✅ |
| 1.4 | Types + central `wedding.ts` config | ✅ |
| 1.5 | SVG illustrations (Ganesha, florals, lotus, marigold, event motifs, dividers) | ✅ |
| 1.6 | Placeholder images + OG image | ✅ |

## Phase 2 — Homepage
| # | Task | Status |
|---|------|--------|
| 2.1 | Welcome screen + envelope animation + music start | ✅ |
| 2.2 | Navbar (floating, mobile menu), Footer/closing | ✅ |
| 2.3 | Hero + countdown + celebration state | ✅ |
| 2.4 | Our Story timeline | ✅ |
| 2.5 | Event cards (5 themes) | ✅ |
| 2.6 | Gallery (masonry, carousel, lightbox, video) | ✅ |
| 2.7 | Formal invitation + print | ✅ |
| 2.8 | WhatsApp greetings + share invitation | ✅ |
| 2.9 | Guestbook (localStorage adapter) | ✅ |
| 2.10 | Venue + map | ✅ |
| 2.11 | Petals, scroll reveal, back‑to‑top, music toggle, loader, reduced motion | ✅ |

## Phase 3 — Uploads & Drive
| # | Task | Status |
|---|------|--------|
| 3.1 | `env.ts` validation, `upload-validation.ts`, `upload-security.ts` | ✅ |
| 3.2 | `google-drive.ts` (auth, folders, resumable session, verify, list, logs) | ✅ |
| 3.3 | API: verify / session / complete / failure | ✅ |
| 3.4 | Upload UI (form, dropzone, previews, progress, retry, success) | ✅ |
| 3.5 | Dev simulation (clearly labelled) | ✅ |
| 3.6 | Admin auth + `/admin/memories` | ✅ |
| 3.7 | OAuth refresh‑token helper script | ✅ |

## Phase 4 — Quality
| # | Task | Status |
|---|------|--------|
| 4.1 | Lint + typecheck + production build | ✅ |
| 4.2 | Playwright e2e (mobile + desktop) | ✅ |
| 4.3 | Visual review via screenshots, polish | ✅ |
| 4.4 | SEO/OG/a11y review | ✅ |

## Phase 5 — Delivery
| # | Task | Status |
|---|------|--------|
| 5.1 | README (setup, Google Cloud, OAuth, Vercel) | ✅ |
| 5.2 | `.env.example` | ✅ |
| 5.3 | Real Google Drive upload test | ⚠️ owner |

## Verification log
- Lint, typecheck and production build: clean.
- Playwright: 44/44 passing (mobile Pixel 7 + desktop Chrome) against a production build and a mock Google Drive server.
- Real Google Drive upload: not yet tested (needs the owner's Google account).

## Next up (owner)
- Replace sample content in src/config/wedding.ts: dates, venues, WhatsApp number, story, bios, parents' names.
- Add real photos and a licensed song.
- Google Cloud + OAuth setup, then a real upload test from Android and iPhone.
- Deploy to Vercel and set environment variables.
