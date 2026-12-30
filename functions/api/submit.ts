interface Env {
  STRIPE_FEATURED_URL?: string;
  STRIPE_SPONSOR_BANNER_URL?: string;
  STRIPE_SPONSOR_CARD_URL?: string;
  STRIPE_SPONSOR_NEWSLETTER_URL?: string;
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const body = (await context.request.json()) as {
      kind?: string;
      tier?: string;
      packageId?: string;
    };
    const kind = body?.kind === "sponsor" ? "sponsor" : "strategy";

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

    return Response.json({ ok: true, checkoutUrl });
  } catch {
    return Response.json(
      { error: "Unable to process submission right now." },
      { status: 500 }
    );
  }
}
