"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Sparkles,
  Users,
  MousePointerClick,
  MailOpen,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { SPONSOR_PACKAGES } from "@/data/sponsors";

function SponsorContent() {
  const searchParams = useSearchParams();
  const [selectedPkg, setSelectedPkg] = useState("banner");
  const [booked, setBooked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const plan = searchParams.get("plan");
    if (plan && SPONSOR_PACKAGES.some((p) => p.id === plan)) {
      setSelectedPkg(plan);
    }
  }, [searchParams]);

  async function handleCheckout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "sponsor",
          packageId: selectedPkg,
          targetWeek: formData.get("targetWeek"),
          company: formData.get("company"),
          email: formData.get("email"),
          url: formData.get("url"),
          pitch: formData.get("pitch"),
        }),
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setBooked(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
          <Sparkles className="h-3.5 w-3.5" />
          Direct Sponsorships · Zero Ad Networks
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
          Reach Systematic US Stock &amp; ETF Traders
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-600 sm:text-lg">
          Put your brokerage, market data API, charting platform, or AI quant
          tool directly in front of self-directed investors and Python
          developers actively building trading workflows.
        </p>
      </div>

      {/* Audience Highlights */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-2xs">
          <Users className="mx-auto h-5 w-5 text-emerald-600" />
          <div className="mt-2 font-mono text-2xl font-bold text-zinc-950">
            High-Intent
          </div>
          <div className="mt-1 text-xs text-zinc-600">
            US Equities, ETF &amp; Python Quant Audience
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-2xs">
          <MousePointerClick className="mx-auto h-5 w-5 text-emerald-600" />
          <div className="mt-2 font-mono text-2xl font-bold text-zinc-950">
            100% Share
          </div>
          <div className="mt-1 text-xs text-zinc-600">
            Non-rotating exclusive sponsor placements
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-center shadow-2xs">
          <MailOpen className="mx-auto h-5 w-5 text-emerald-600" />
          <div className="mt-2 font-mono text-2xl font-bold text-zinc-950">
            Weekly Brief
          </div>
          <div className="mt-1 text-xs text-zinc-600">
            Delivered before Monday US market open
          </div>
        </div>
      </div>

      {/* Packages */}
      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {SPONSOR_PACKAGES.map((pkg) => {
          const active = selectedPkg === pkg.id;
          return (
            <div
              key={pkg.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                active
                  ? "border-emerald-600 bg-white shadow-md ring-2 ring-emerald-600/20"
                  : "border-zinc-200 bg-white shadow-2xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    {pkg.slotsPerWeek}
                  </span>
                  {pkg.highlighted && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      Most Popular
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-zinc-950">
                  {pkg.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="font-mono text-3xl font-bold text-zinc-950">
                    {pkg.price}
                  </span>
                  <span className="text-sm text-zinc-600">{pkg.cadence}</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  {pkg.description}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm text-zinc-700">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="#book"
                onClick={() => setSelectedPkg(pkg.id)}
                className={`mt-6 inline-flex h-10 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? "bg-zinc-950 text-white hover:bg-zinc-800"
                    : "border border-zinc-200 bg-zinc-50 text-zinc-900 hover:bg-zinc-100"
                }`}
              >
                {active ? `Selected (${pkg.price})` : `Select ${pkg.price} Package`}
              </a>
            </div>
          );
        })}
      </div>

      {/* Booking Form */}
      <section
        id="book"
        className="mx-auto mt-14 max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-8"
      >
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-zinc-950">
            Reserve Your Sponsorship Slot
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-zinc-600">
          Choose your package, preferred launch week, and ad copy below. We will
          confirm slot availability and send your invoice link within 24 hours.
        </p>

        {booked ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>Sponsorship Request Received</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
              Thank you! Your slot reservation has been recorded. We will verify
              availability for your target week and follow up by email with your
              checkout link and placement preview.
            </p>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sponsor-package"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  Package *
                </label>
                <select
                  id="sponsor-package"
                  name="packageId"
                  value={selectedPkg}
                  onChange={(e) => setSelectedPkg(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
                >
                  {SPONSOR_PACKAGES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.price}
                      {p.cadence})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="sponsor-week"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  Target Start Week *
                </label>
                <input
                  id="sponsor-week"
                  name="targetWeek"
                  type="week"
                  required
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sponsor-company"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  Company / Brand Name *
                </label>
                <input
                  id="sponsor-company"
                  name="company"
                  type="text"
                  required
                  autoComplete="organization"
                  placeholder="e.g., QuantData API"
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label
                  htmlFor="sponsor-email"
                  className="block text-xs font-semibold text-zinc-800"
                >
                  Work Email *
                </label>
                <input
                  id="sponsor-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="growth@company.com"
                  className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sponsor-url"
                className="block text-xs font-semibold text-zinc-800"
              >
                Landing Page URL *
              </label>
              <input
                id="sponsor-url"
                name="url"
                type="url"
                required
                placeholder="https://yourproduct.com/?ref=stratvault"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="sponsor-pitch"
                className="block text-xs font-semibold text-zinc-800"
              >
                1-Line Ad Pitch (max 140 chars) *
              </label>
              <input
                id="sponsor-pitch"
                name="pitch"
                type="text"
                required
                maxLength={140}
                placeholder="Real-time US equity tick data & Python SDK for systematic traders."
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <span>{loading ? "Submitting..." : "Request Sponsorship Slot"}</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

export default function SponsorPage() {
  return (
    <Suspense
      fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-sm text-zinc-600">Loading sponsorship packages...</div>}
    >
      <SponsorContent />
    </Suspense>
  );
}
