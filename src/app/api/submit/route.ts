import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const STORE_DIR = path.join(process.cwd(), ".data");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const kind = body?.kind === "sponsor" ? "sponsor" : "strategy";
    const file = path.join(
      STORE_DIR,
      kind === "sponsor" ? "sponsors.json" : "submissions.json"
    );

    await fs.mkdir(STORE_DIR, { recursive: true });
    let list: unknown[] = [];
    try {
      const raw = await fs.readFile(file, "utf-8");
      list = JSON.parse(raw);
    } catch {
      list = [];
    }

    list.push({
      ...body,
      receivedAt: new Date().toISOString(),
    });
    await fs.writeFile(file, JSON.stringify(list, null, 2), "utf-8");

    // Return optional Stripe Payment Link when configured via env vars
    let checkoutUrl: string | null = null;
    if (kind === "strategy" && body?.tier === "featured") {
      checkoutUrl = process.env.STRIPE_FEATURED_URL ?? null;
    } else if (kind === "sponsor") {
      const map: Record<string, string | undefined> = {
        banner: process.env.STRIPE_SPONSOR_BANNER_URL,
        card: process.env.STRIPE_SPONSOR_CARD_URL,
        newsletter: process.env.STRIPE_SPONSOR_NEWSLETTER_URL,
      };
      checkoutUrl = map[String(body?.packageId ?? "banner")] ?? null;
    }

    return NextResponse.json({ ok: true, checkoutUrl });
  } catch {
    return NextResponse.json(
      { error: "Unable to save submission." },
      { status: 500 }
    );
  }
}
