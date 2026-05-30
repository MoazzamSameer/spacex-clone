/**
 * fetch-one.mjs — fill a single panel image, trying queries until one yields a
 * good landscape NASA photo. Usage: node scripts/fetch-one.mjs <panelId> "q1" "q2" ...
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "nasa");
const [panelId, ...queries] = process.argv.slice(2);
const timeout = () => ({ signal: AbortSignal.timeout(30000) });

async function search(q) {
  const r = await fetch(
    `https://images-api.nasa.gov/search?q=${encodeURIComponent(
      q
    )}&media_type=image`,
    timeout()
  );
  if (!r.ok) return [];
  return (await r.json()).collection?.items ?? [];
}

async function download(id) {
  for (const v of ["large", "medium", "orig"]) {
    const url = `https://images-assets.nasa.gov/image/${id}/${id}~${v}.jpg`;
    try {
      const resp = await fetch(url, timeout());
      if (resp.ok) {
        const buf = Buffer.from(await resp.arrayBuffer());
        if (buf.length > 40000) return { buf, url };
      }
    } catch {}
  }
  return null;
}

await mkdir(OUT, { recursive: true });
let done = false;
for (const q of queries) {
  if (done) break;
  const items = await search(q);
  for (let i = 0; i < Math.min(items.length, 10); i++) {
    const data = items[i]?.data?.[0];
    if (!data?.nasa_id) continue;
    const got = await download(data.nasa_id);
    if (!got) continue;
    await writeFile(path.join(OUT, `${panelId}.jpg`), got.buf);
    console.log(
      JSON.stringify({
        panel: panelId,
        query: q,
        nasa_id: data.nasa_id,
        title: data.title,
        center: data.center ?? null,
        date_created: data.date_created ?? null,
        source: got.url,
        license: "Public domain — NASA",
        bytes: got.buf.length,
      })
    );
    done = true;
    break;
  }
}
if (!done) console.log("NONE");
