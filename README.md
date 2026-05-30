# SpaceX Landing Page — Educational React Clone

A full-stack **React (Next.js)** recreation of the [spacex.com](https://www.spacex.com/)
landing page, built as a learning exercise in cloning a real website end to end:
structure → styling → interactivity → backend.

> **Disclaimer.** This is an independent educational project and is **not affiliated
> with, endorsed by, or connected to Space Exploration Technologies Corp.** All marketing
> copy here is original placeholder text written for this demo; the panel photography is
> **public-domain NASA imagery** (credited in [`public/nasa/CREDITS.json`](public/nasa/CREDITS.json)),
> with layered-CSS "scenes" behind it as an offline fallback; and the wordmark is plain
> styled text — not SpaceX's logo. Product names (Falcon 9, Dragon, Starship, Starlink) are
> used only as factual references. No SpaceX photography, video, or marketing copy is
> reproduced.

---

## What it recreates

The distinctive SpaceX landing-page pattern:

- A **fixed, transparent navigation** that picks up a dark wash on scroll, with a
  centered wordmark, inline section links, and a `MENU` button.
- A **slide-in full-screen overlay menu** (Escape / backdrop / link to close).
- A stack of **full-viewport "scene" panels**, each with an eyebrow label, a large
  uppercase headline, a one-line description, and outlined call-to-action buttons.
- **Scroll-snap** between panels for that paneled, deliberate feel.
- A **"Get Launch Updates" form** wired to a real backend route.
- A minimal **footer**.

The aesthetic — pure-black canvas, uppercase geometric display type, generous
letter-spacing, thin CTAs that invert on hover — is reproduced with CSS. Each panel
shows a **public-domain NASA photograph** (downloaded into `public/nasa/`) behind a
legibility scrim; a layered CSS gradient + starfield "scene" sits underneath as a
graceful fallback, so the page still **renders offline** even if an image is missing.

---

## Tech stack

| Layer        | Choice                                  |
| ------------ | --------------------------------------- |
| Framework    | Next.js (App Router) + React            |
| Styling      | CSS Modules + a small global token layer |
| Backend      | Next.js Route Handler (`/api/subscribe`) |
| Persistence  | JSON file (`data/subscribers.json`) — swappable for a DB/ESP |
| Language     | JavaScript (no build-time TS needed)    |

---

## Quick start

```bash
cd spacex-clone
npm install
npm run dev
# open http://localhost:3000
```

Build for production:

```bash
npm run build && npm start
```

---

## Project structure

```
spacex-clone/
├── app/
│   ├── layout.js              # <html>/<body>, metadata, global CSS import
│   ├── page.js                # assembles Navbar + Panels + Form + Footer
│   ├── globals.css            # design tokens + base layer + shared primitives
│   └── api/subscribe/route.js # POST/GET backend for the form
├── components/
│   ├── Navbar.js / .module.css      # fixed nav, scroll state, menu trigger
│   ├── Menu.js / .module.css        # slide-in overlay menu
│   ├── Panel.js / .module.css       # full-screen scene + CSS "photography"
│   ├── SubscribeForm.js / .module.css  # form + states, fetch to /api
│   └── Footer.js / .module.css
├── lib/sections.js            # all panel content + nav/menu data (one source of truth)
├── public/nasa/               # downloaded public-domain NASA photos + CREDITS.json
├── scripts/                   # fetch-nasa.mjs (all panels) + fetch-one.mjs (one panel)
├── data/                      # runtime store (subscribers.json created on first POST)
└── docs/PROCESS.md            # the build write-up (prompts, what worked/didn't)
```

---

## The three layers (the breakdown the brief asked for)

### 1. Structure (HTML / layout)
Semantic, server-rendered markup driven by data:
- `app/page.js` lays out a `<header>` (nav), a `<main>` of `<section>` panels, and a
  `<footer>`.
- Every panel is a `<section id="…">` so the nav links are plain in-page anchors —
  no router needed for the single-page demo.
- Content is **data-driven**: [`lib/sections.js`](lib/sections.js) is the single source
  of truth for panels, nav links, and the overlay menu. Add an object → get a new panel.
- Headings are leveled correctly: the hero is the page `<h1>`, every other panel an
  `<h2>` (good for accessibility and SEO).

### 2. Styling (CSS)
- **Tokens** (`globals.css`): colors, the display/body font stacks, `--nav-height`,
  easing, and shared primitives (`.btn`, `.display-title`, `.eyebrow`).
- **CSS Modules** per component → locally-scoped class names, no collisions.
- **The "photography" is CSS.** Each panel background is a stack of `radial-gradient`s
  (planet limb glow, engine plume, sunrise horizon) over a vertical base gradient, plus a
  shared twinkling starfield. See the `.scene-*` classes in `Panel.module.css`.
- **Responsive**: `clamp()` for fluid type/spacing; inline nav links collapse to just the
  `MENU` button under 900px; CTAs stack on mobile.
- **Motion-safe**: honors `prefers-reduced-motion` (disables smooth-scroll, snap, twinkle).

### 3. Functionality (JS / React)
- **`Navbar`** (`"use client"`): a scroll listener toggles the nav's dark wash; owns the
  `menuOpen` state and locks body scroll while the overlay is open.
- **`Menu`**: controlled overlay; closes on Escape, backdrop click, or link selection;
  `role="dialog"` + `aria-modal` and focus move-in for keyboard users.
- **`SubscribeForm`**: controlled inputs, client-side email validation, then a `fetch`
  POST to the backend with explicit **idle / loading / success / error** states and a
  success card.
- **Scroll-snap + smooth scroll** give the panel-to-panel navigation.

---

## The backend (Advanced Layer)

The form talks to a real Next.js **Route Handler** at
[`app/api/subscribe/route.js`](app/api/subscribe/route.js):

- `POST /api/subscribe` — validates the email server-side, **dedupes** by email, and
  appends `{ email, name, subscribedAt }` to `data/subscribers.json`.
- `GET /api/subscribe` — returns `{ count }` so you can verify the backend without
  exposing stored emails.

Try it from the command line:

```bash
# subscribe
curl -X POST http://localhost:3000/api/subscribe \
  -H 'Content-Type: application/json' \
  -d '{"email":"crew@example.com","name":"Ada"}'

# check the count
curl http://localhost:3000/api/subscribe

# see what was stored
cat data/subscribers.json
```

### Swapping the file store for a real service / connector

The form's contract (`POST` JSON `{email, name}`) never changes — only the two helpers
`readSubscribers` / `writeSubscribers` in the route do. Drop-in options:

- **Database**: replace the file helpers with Prisma + SQLite/Postgres, or Mongo.
- **Email service provider (ESP)**: forward the email to **Resend**, **Mailchimp**, or
  **ConvertKit** via their REST API inside the `POST` handler. Put the API key in
  `.env.local` (`RESEND_API_KEY=…`) and read it with `process.env`.
- **Serverless / hosted**: the same handler deploys as-is on Vercel; for a persistent
  store there, use a hosted DB rather than the local file (serverless filesystems are
  ephemeral).

---

## Customizing

- **Imagery** → each panel's `image` in `lib/sections.js` points at a file in
  `public/nasa/`. Re-fetch fresh public-domain NASA photos any time with
  `node scripts/fetch-nasa.mjs` (edit the per-panel search queries at the top), or fill a
  single panel with `node scripts/fetch-one.mjs <panelId> "query 1" "query 2"`. To use your
  own image, drop a file in `/public` and point `image` at it — the CSS scene stays behind
  as a fallback if the file is missing. Sources/attribution are tracked in
  `public/nasa/CREDITS.json`.
- **The real font** → SpaceX uses a custom geometric face. Get closer by importing a
  condensed font with `next/font` (e.g. via `next/font/google`) and pointing
  `--font-display` at it in `globals.css`.
- **More panels** → add an object to the `sections` array; nav/menu entries live in the
  same file.

---

## Accessibility & SEO notes
- Single `<h1>`, sequential `<h2>`s, `lang="en"`, descriptive `metadata`.
- The overlay menu is a labeled `dialog`, keyboard-dismissible, with focus management.
- Form inputs have real `<label>`s, `aria-invalid`, and `aria-live` status messaging.
- `prefers-reduced-motion` respected throughout.

## Honest limitations
- It's a **stylistic + structural** clone, not a pixel-perfect copy: no real SpaceX
  photography, video, or copy, and the font is an approximation.
- The data store is a local JSON file — fine for the demo, not for production.
- Section "Learn More" links scroll within this single page rather than routing to
  sub-pages.

## Credits
- **Imagery:** NASA Image and Video Library (https://images.nasa.gov) — U.S. Government
  works in the public domain. Per-image source, ID, and date are listed in
  [`public/nasa/CREDITS.json`](public/nasa/CREDITS.json). NASA does not endorse this project.
- Built with Next.js and React.

See [`docs/PROCESS.md`](docs/PROCESS.md) for the full build write-up.
