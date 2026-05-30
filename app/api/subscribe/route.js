import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";

// Needs the Node runtime (uses the filesystem), not the Edge runtime.
export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "subscribers.json");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function readSubscribers() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === "ENOENT") return []; // first run — file not created yet
    throw err;
  }
}

async function writeSubscribers(list) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(list, null, 2), "utf8");
}

/**
 * POST /api/subscribe
 * Body: { email: string, name?: string }
 * Persists the subscriber to data/subscribers.json (deduped by email).
 *
 * Swap the file store for a real DB or an ESP (Mailchimp/Resend/etc.) by
 * replacing read/writeSubscribers — the contract with the form stays the same.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email = String(body?.email || "").trim().toLowerCase();
  const name = String(body?.name || "").trim().slice(0, 120);

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 422 }
    );
  }

  try {
    const subscribers = await readSubscribers();

    if (subscribers.some((s) => s.email === email)) {
      return NextResponse.json(
        { message: "You're already on the list — stand by for updates." },
        { status: 200 }
      );
    }

    subscribers.push({
      email,
      name: name || null,
      subscribedAt: new Date().toISOString(),
    });
    await writeSubscribers(subscribers);

    return NextResponse.json(
      {
        message: "You're on the list. Stand by for launch updates.",
        count: subscribers.length,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("subscribe error:", err);
    return NextResponse.json(
      { error: "Server error saving your subscription. Please try again." },
      { status: 500 }
    );
  }
}

/**
 * GET /api/subscribe — small status endpoint for the demo (returns the count).
 * Handy for verifying the backend without exposing the stored emails.
 */
export async function GET() {
  const subscribers = await readSubscribers();
  return NextResponse.json({ count: subscribers.length });
}
