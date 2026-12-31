interface KVNamespaceLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  STRATVAULT_DATA?: KVNamespaceLike;
  BEEHIIV_API_KEY?: string;
  BEEHIIV_PUBLICATION_ID?: string;
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const body = (await context.request.json()) as { email?: string };
    const email = String(body?.email ?? "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();

    // Persist directly to Cloudflare KV (STRATVAULT_DATA)
    if (context.env.STRATVAULT_DATA) {
      await context.env.STRATVAULT_DATA.put(
        `sub:${email}`,
        JSON.stringify({ email, createdAt: now, source: "stratvault.leadhigh.ai" })
      );

      const rawIndex = await context.env.STRATVAULT_DATA.get("subscribers:index");
      const list: string[] = rawIndex ? JSON.parse(rawIndex) : [];
      if (!list.includes(email)) {
        list.push(email);
        await context.env.STRATVAULT_DATA.put(
          "subscribers:index",
          JSON.stringify(list)
        );
      }
    }

    // Optional Beehiiv forwarding if configured later
    if (context.env.BEEHIIV_API_KEY && context.env.BEEHIIV_PUBLICATION_ID) {
      await fetch(
        `https://api.beehiiv.com/v2/publications/${context.env.BEEHIIV_PUBLICATION_ID}/subscriptions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${context.env.BEEHIIV_API_KEY}`,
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

    return Response.json({ ok: true, stored: Boolean(context.env.STRATVAULT_DATA) });
  } catch {
    return Response.json(
      { error: "Unable to process subscription right now." },
      { status: 500 }
    );
  }
}
