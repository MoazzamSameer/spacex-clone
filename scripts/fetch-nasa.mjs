/**
 * fetch-nasa.mjs — download one public-domain NASA photo per panel.
 *
 * Source: NASA Image and Video Library (https://images.nasa.gov), a U.S.
 * Government work in the public domain. Images are saved to public/nasa/<id>.jpg
 * and credited in public/nasa/CREDITS.json.
 *
 * Run: node scripts/fetch-nasa.mjs
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "nasa");

// One curated query per panel. `idx` lets us skip to a better-framed result.
const PANELS = [
  { id: "starship", q: "Artemis I SLS night launch", idx: 0 },
  { id: "falcon9", q: "Falcon 9 launch liftoff", idx: 0 },
  { id: "dragon", q: "Crew Dragon approaching International Space Station", idx: 0 },
  { id: "starlink", q: "Earth at night city lights from space station", idx: 0 },
  { id: "human-spaceflight", q: "astronaut spacewalk Earth EVA", idx: 0 },
];

const timeout = () => ({ signal: AbortSignal.timeout(30000) });

async function search(q) {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    q
  )}&media_type=image`;
  const r = await fetch(url, timeout());
  if (!r.ok) throw new Error(`search ${r.status}`);
  const j = await r.json();
  return j.collection?.items ?? [];
}

// Prefer larger renditions for full-screen backgrounds, with fallbacks.
async function download(nasaId) {
  for (const v of ["large", "medium", "orig"]) {
    const url = `https://images-assets.nasa.gov/image/${nasaId}/${nasaId}~${v}.jpg`;
    try {
      const resp = await fetch(url, timeout());
      if (resp.ok) {
        const buf = Buffer.from(await resp.arrayBuffer());
        if (buf.length > 20000) return { buf, url };
      }
    } catch {
      /* try next variant */
    }
  }
  // Fallback: read the asset manifest and grab any jpg.
  try {
    const cr = await fetch(
      `https://images-assets.nasa.gov/image/${nasaId}/collection.json`,
      timeout()
    );
    if (cr.ok) {
      const arr = await cr.json();
      const cand =
        arr.find((u) => /~large\.jpg$/.test(u)) ||
        arr.find((u) => /~medium\.jpg$/.test(u)) ||
        arr.find((u) => /\.jpg$/i.test(u));
      if (cand) {
        const resp = await fetch(cand, timeout());
        if (resp.ok) {
          const buf = Buffer.from(await resp.arrayBuffer());
          if (buf.length > 20000) return { buf, url: cand };
        }
      }
    }
  } catch {
    /* give up on this id */
  }
  return null;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const credits = [];

  for (const panel of PANELS) {
    let items = [];
    try {
      items = await search(panel.q);
    } catch (e) {
      console.log(`✗ ${panel.id}: search failed (${e.message})`);
      continue;
    }

    let saved = false;
    for (let i = panel.idx; i < Math.min(items.length, panel.idx + 8); i++) {
      const data = items[i]?.data?.[0];
      if (!data?.nasa_id) continue;
      const got = await download(data.nasa_id);
      if (!got) continue;

      await writeFile(path.join(OUT, `${panel.id}.jpg`), got.buf);
      credits.push({
        panel: panel.id,
        nasa_id: data.nasa_id,
        title: data.title,
        center: data.center ?? null,
        date_created: data.date_created ?? null,
        source: got.url,
        license: "Public domain — NASA",
      });
      console.log(
        `✓ ${panel.id.padEnd(18)} ← ${data.nasa_id}  ${(
          got.buf.length / 1024
        ).toFixed(0)}KB  "${(data.title ?? "").slice(0, 56)}"`
      );
      saved = true;
      break;
    }
    if (!saved) console.log(`✗ ${panel.id}: no usable image for "${panel.q}"`);
  }

  await writeFile(
    path.join(OUT, "CREDITS.json"),
    JSON.stringify(credits, null, 2)
  );
  console.log(`\nSaved ${credits.length}/${PANELS.length} images → ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
