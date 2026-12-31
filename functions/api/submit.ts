interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  STRATVAULT_DATA?: KVNamespaceLike;
  STRIPE_FEATURED_URL?: string;
  STRIPE_SPONSOR_BANNER_URL?: string;
  STRIPE_SPONSOR_CARD_URL?: string;
  STRIPE_SPONSOR_NEWSLETTER_URL?: string;
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const body = (await context.request.json()) as Record<string, unknown>;
    const kind = body?.kind === "sponsor" ? "sponsor" : "strategy";
    const now = new Date().toISOString();
    const recordId = `${kind}:${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // Persist directly to Cloudflare KV (STRATVAULT_DATA)
    if (context.env.STRATVAULT_DATA) {
      await context.env.STRATVAULT_DATA.put(
        recordId,
        JSON.stringify({ ...body, kind, receivedAt: now })
      );

      const indexKey = kind === "sponsor" ? "sponsors:index" : "submissions:index";
      const rawIndex = await context.env.STRATVAULT_DATA.get(indexKey);
      const list: string[] = rawIndex ? JSON.parse(rawIndex) : [];
      list.push(recordId);
      await context.env.STRATVAULT_DATA.put(indexKey, JSON.stringify(list));
    }

    let checkoutUrl: string | null = null;
    if (kind === "strategy" && body?.tier === "featured") {
      checkoutUrl = context.env.STRIPE_FEATURED_URL ?? null;
    } else if (kind === "sponsor") {
      const map: Record<string, string | undefined> = {
        banner: context.env.STRIPE_SPONSOR_BANNER_URL,
        card: context.env.STRIPE_SPONSOR_CARD_URL,
        newsletter: context.env.STRIPE_SPONSOR_NEWSLETTER_URL,
      };
      checkoutUrl = map[String(body?.packageId ?? "banner")] ?? null;
    }

    return Response.json({
      ok: true,
      id: recordId,
      stored: Boolean(context.env.STRATVAULT_DATA),
      checkoutUrl,
    });
  } catch {
    return Response.json(
      { error: "Unable to process submission right now." },
      { status: 500 }
    );
  }
}
