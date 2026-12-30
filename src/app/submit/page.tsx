"use client";

import { useState } from "react";
import { Check, CheckCircle2, Zap, Send } from "lucide-react";
import { CATEGORIES } from "@/data/categories";

export default function SubmitPage() {
  const [tier, setTier] = useState<"free" | "featured">("free");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const payload = {
      kind: "strategy",
      tier,
      name: formData.get("name"),
      category: formData.get("category"),
      tickers: formData.get("tickers"),
      sourceUrl: formData.get("sourceUrl"),
      rules: formData.get("rules"),
      email: formData.get("email"),
    };
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
          Contribute or Promote
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          Submit a US Stock or ETF Strategy
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600">
          Share a public quantitative strategy, academic paper replication, or
          open-source Pine Script / Python backtest with the StratVault
          community.
        </p>
      </div>

      {/* Pricing Tier Toggle (OpenAlternative Playbook) */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setTier("free")}
          className={`cursor-pointer rounded-2xl border p-6 text-left transition-all ${
            tier === "free"
              ? "border-zinc-950 bg-white ring-2 ring-zinc-950/10"
              : "border-zinc-200 bg-white/70 hover:border-zinc-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-950">
              Standard Listing
            </span>
            <span className="font-mono text-lg font-bold text-zinc-950">
              Free
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600">
            Reviewed in our weekly community queue (usually 7–14 days).
          </p>
          <ul className="mt-4 space-y-2 text-xs text-zinc-600">
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Permanent SEO strategy page</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Attribution to your GitHub / X / Substack</span>
            </li>
          </ul>
        </button>

        <button
          type="button"
          onClick={() => setTier("featured")}
          className={`cursor-pointer rounded-2xl border p-6 text-left transition-all ${
            tier === "featured"
              ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-600/15"
              : "border-zinc-200 bg-white/70 hover:border-zinc-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-950">
              <Zap className="h-4 w-4 text-emerald-600" />
              Fast-Track + Featured
            </span>
            <span className="font-mono text-lg font-bold text-emerald-700">
              $199{" "}
              <span className="text-xs font-normal text-zinc-500">one-time</span>
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600">
            Ideal for quant SaaS tools, open-source libraries, and financial
            newsletters seeking instant exposure &amp; a dofollow backlink.
          </p>
          <ul className="mt-4 space-y-2 text-xs text-zinc-700">
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Published within 24 hours with Popular badge</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Featured in next Sunday&apos;s Weekly Quant Brief</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Dofollow source link to your tool or research blog</span>
            </li>
          </ul>
        </button>
      </div>

      {/* Submission Form */}
      <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-8">
        {submitted ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="mt-3 text-lg font-semibold text-zinc-950">
              Strategy Submission Received!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600">
              {tier === "featured"
                ? "In production, this button redirects directly to your Stripe Checkout link ($199) and triggers instant publishing."
                : "Thanks for contributing! Our curation pipeline will review the rules and add it to the directory queue."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-800">
                  Strategy Name *
                </label>
                <input
                  id="strategy-name"
                  name="name"
                  type="text"
                  required
                  placeholder="e.g., Adaptive Asset Allocation (AAA)"
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800">
                  Category *
                </label>
                <select
                  id="strategy-category"
                  name="category"
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-800">
                  Tickers / Universe *
                </label>
                <input
                  id="strategy-tickers"
                  name="tickers"
                  type="text"
                  required
                  placeholder="e.g., SPY, QQQ, TLT, GLD, VNQ"
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 font-mono text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800">
                  Source Paper / GitHub / Author URL *
                </label>
                <input
                  id="strategy-source"
                  name="sourceUrl"
                  type="url"
                  required
                  placeholder="https://github.com/..."
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800">
                Plain-English Entry &amp; Exit Rules *
              </label>
              <textarea
                id="strategy-rules"
                name="rules"
                rows={4}
                required
                placeholder="Describe exact lookback periods, entry triggers, exit/stop rules, and rebalance schedule..."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 p-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800">
                Your Email (for approval notification) *
              </label>
              <input
                id="submitter-email"
                name="email"
                type="email"
                required
                placeholder="you@domain.com"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>
                {tier === "featured"
                  ? "Continue to Stripe Checkout ($199)"
                  : "Submit Free Listing"}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
