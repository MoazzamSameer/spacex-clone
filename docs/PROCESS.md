# Build Process — Cloning the SpaceX Landing Page

This documents *how* the clone was built: the prompting/decomposition strategy, what
worked, what didn't, and how the outputs were improved across passes. It's the
"Document Your Process" deliverable from the brief.

---

## 1. Goal & method

**Goal:** recreate the spacex.com landing page as a full-stack React app, then connect
its form to a backend.

**Method — decompose before generating.** Rather than asking for "the whole site" in one
shot (which produces vague, generic output), the site was broken into the three layers
the brief names, and each was prompted for separately:

1. **Structure** (semantic HTML / component tree / layout)
2. **Styling** (the SpaceX visual language in CSS)
3. **Functionality** (React state, interactivity, the backend)

Two upfront decisions were settled before any code was written, because they change the
whole project shape:

| Decision        | Chosen                     | Why |
| --------------- | -------------------------- | --- |
| Stack           | **Next.js (full-stack)**   | One project for UI *and* the form's API route — cleanest path to the "connect to backend" requirement. |
| Assets/fidelity | **Public-domain + CSS**    | Avoids bundling copyrighted SpaceX photography; the page renders offline; real images can be slotted in later. |

---

## 2. The prompts that were used (and how they evolved)

These are the actual working prompts, in order. The pattern: **broad framing → targeted
per-component prompts → refinement prompts.** Reusable for cloning any site.

### Discovery / framing
> "Break the SpaceX landing page into Structure (layout), Styling (CSS language), and
> Functionality (interactivity + backend). For each, list the concrete pieces I'd need to
> rebuild it in React."

This produced the component inventory: fixed transparent nav, slide-in menu, repeating
full-screen panels with eyebrow/headline/CTAs, a subscribe form, footer.

### Structure
> "Generate a data-driven Next.js layout where each full-screen section is a `<section>`
> with an id, rendered from a `sections` array. Hero is `<h1>`, the rest `<h2>`. Nav links
> are in-page anchors."

→ Gave `lib/sections.js` as the single source of truth + `page.js` that maps over it.

### Styling
> "Write the SpaceX visual language as CSS tokens: pure-black background, uppercase
> geometric display type with wide letter-spacing, thin outlined CTA buttons that invert
> on hover. Then build each section background as **layered CSS gradients** (planet-limb
> glow, engine plume, sunrise horizon) plus a starfield — no external images."

→ The `.scene-*` classes. The "photography is CSS" instruction was the key unlock for the
offline requirement.

### Functionality
> "Make the nav a client component that adds a dark wash on scroll and toggles a
> full-screen overlay menu (Escape/backdrop/link to close, lock body scroll). Build a
> subscribe form with controlled inputs, client-side email validation, and explicit
> idle/loading/success/error states that POSTs to `/api/subscribe`."

### Backend (Advanced Layer)
> "Write a Next.js Route Handler for `/api/subscribe`: validate the email server-side,
> dedupe by email, append to `data/subscribers.json`. Add a GET that returns the count.
> Structure the read/write so the file store can be swapped for a DB or an ESP later."

### Refinement prompts (the ones that actually raised quality)
- "Add a graceful fallback so a failed image URL reveals the CSS scene beneath it."
- "Make it accessible: dialog semantics on the menu, real labels + aria-live on the form,
  and respect `prefers-reduced-motion`."
- "Add a disclaimer and keep all marketing copy original — don't reproduce SpaceX's text."

---

## 3. What worked

- **Decomposing first.** Prompting per-layer (structure, then style, then behavior) gave
  far cleaner, more correct code than a single "build the SpaceX site" mega-prompt.
- **Data-driven sections.** Putting all content in `lib/sections.js` meant the layout,
  nav, and overlay menu stay in sync automatically and new panels are one object.
- **CSS-as-photography.** Layered `radial-gradient`s convincingly evoke a planet limb /
  engine plume / sunrise without shipping a single image — so it works with no network and
  sidesteps the copyright problem entirely.
- **Stable form ⇄ backend contract.** Because the form only knows "POST JSON to
  `/api/subscribe`," the persistence layer can change (file → DB → ESP) without touching
  the UI.
- **CSS Modules** kept component styles isolated — no naming collisions, easy to reason
  about each file in isolation.

## 4. What didn't work / pitfalls hit

- **A single mega-prompt** ("clone spacex.com") produced generic, low-fidelity output and
  missed the paneled scroll feel. Decomposition fixed it.
- **`scroll-snap-type: mandatory`** trapped the shorter subscribe/footer sections and felt
  hostile. Switching to **`proximity`** kept the panel snap while letting short sections
  scroll naturally.
- **Trailing `letter-spacing` on the wordmark** shifted it visually off-center; corrected
  with a compensating `padding-left` equal to the spacing.
- **Relying on external/CDN images** was the original plan but risked broken images
  offline and copyright issues — replaced with the CSS-scene + optional-image-with-fallback
  approach.
- **Fonts:** SpaceX's exact custom face isn't freely available, so the display type is a
  system-stack approximation. Documented as a known gap with a `next/font` upgrade path.
- **`fs` in a route handler** must run on the Node runtime — pinned with
  `export const runtime = "nodejs"` so it isn't optimized onto the Edge runtime (no `fs`
  there).

## 5. How outputs were improved (iteration loop)

The quality came from **small, specific follow-up prompts**, not from one big ask:

1. **Generate** a first version of each component.
2. **Run & observe** (`npm run dev`) — note what felt off (snap behavior, contrast,
   centering).
3. **Refine with a targeted prompt** naming the exact symptom ("short sections get
   trapped by snap"), not a vague one ("make scrolling better").
4. **Harden**: add fallbacks (image → CSS scene), accessibility (dialog/labels/aria-live),
   resilience (server-side validation + dedupe in addition to client checks).
5. **Document** decisions inline as code comments so the *why* survives.

**Rules of thumb that improved results**
- Name the visual reference concretely ("planet-limb glow at the bottom edge") instead of
  "make it look like space."
- Always ask for the failure path (loading, empty, error, offline), not just the happy
  path.
- Specify the seam you want to keep flexible ("structure read/write so it's swappable").
- Keep one source of truth for content; prompt for the renderer, not for hard-coded copy.

---

## 6. Adding real NASA imagery (second pass)

After the CSS-only build, the next step was slotting in real photography. NASA's Image
and Video Library is public domain, so it's the safe, free choice.

**Prompt / approach**
> "Download one public-domain NASA photo per panel into `public/nasa/`, credit each in a
> JSON file, and wire them into `sections[].image` — keeping the CSS scene as a fallback."

Built `scripts/fetch-nasa.mjs`: query the NASA search API per panel → take the first
result with a usable rendition → download the `~large` JPEG → record attribution.

**What worked**
- The asset URL pattern is predictable: `images-assets.nasa.gov/image/<id>/<id>~large.jpg`,
  with `~medium`/`~orig` fallbacks — so downloads are reliable.
- The first "Falcon 9 launch" hit was literally a NASA SpaceX Demo-1 liftoff photo; the
  ISS Earth-at-night shot is a perfect Starlink backdrop.
- The **image-with-CSS-fallback** layering paid off: no code changes needed to drop photos
  in — just set `image`, and a missing file silently reveals the scene beneath.

**What didn't (and the fixes)**
- The hero query *"Artemis I SLS night launch"* returned items whose assets didn't resolve
  → wrote `scripts/fetch-one.mjs` to try **several queries** until one downloads (landed an
  Apollo-era Saturn V). Lesson: don't trust a single search query for a specific shot.
- White centered text over **bright** photos (city lights, Earth limb) lost contrast → added
  a `.hasImage .overlay` rule with a centred radial scrim, applied **only** when a photo is
  present so the CSS scenes stay vivid.
- The preview tool's screenshot occasionally returned a **partial/stale frame** after a DOM
  change (one panel looked "banded"). Confirmed it was a tooling artifact, not a bug, by
  probing the live geometry (`imageLayer` height === panel height) rather than trusting the
  image — a good reminder to **verify with measurements, not just screenshots**.

---

## 7. If continuing

- Swap the JSON store for SQLite (Prisma) or forward to Resend/Mailchimp.
- Optimize the bundled photos (they're ~1920px JPEGs) or serve them through `next/image`.
- Add real sub-routes for each vehicle instead of in-page anchors.
- Import a closer condensed display font via `next/font`.
- Add a tiny test (Playwright) for the form's success/error states.
