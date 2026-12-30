import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const STORE_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(STORE_DIR, "subscribers.json");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Optional Beehiiv forwarding when configured in production
    const beehiivKey = process.env.BEEHIIV_API_KEY;
    const beehiivPub = process.env.BEEHIIV_PUBLICATION_ID;
    if (beehiivKey && beehiivPub) {
      await fetch(
        `https://api.beehiiv.com/v2/publications/${beehiivPub}/subscriptions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${beehiivKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            reactivate_existing: true,
            send_welcome_email: true,
          }),
        }
      );
    }

    // Local JSON persistence for self-hosted / dev tracking
    await fs.mkdir(STORE_DIR, { recursive: true });
    let list: Array<{ email: string; createdAt: string }> = [];
    try {
      const raw = await fs.readFile(STORE_FILE, "utf-8");
      list = JSON.parse(raw);
    } catch {
      list = [];
    }

    if (!list.some((item) => item.email === email)) {
      list.push({ email, createdAt: new Date().toISOString() });
      await fs.writeFile(STORE_FILE, JSON.stringify(list, null, 2), "utf-8");
    }

    return NextResponse.json({ ok: true, total: list.length });
  } catch {
    return NextResponse.json(
      { error: "Unable to process subscription right now." },
      { status: 500 }
    );
  }
}
