import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy & Contact",
  description:
    "How StratVault handles newsletter emails, strategy submissions, sponsorship inquiries, and educational disclaimers.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Directory</span>
      </Link>

      <div className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-10">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacy &amp; Transparency
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Privacy Policy &amp; Contact
        </h1>
        <p className="mt-2 text-xs text-zinc-600">Last updated: December 31, 2026</p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-zinc-700">
          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              StratVault only collects information you voluntarily submit through
              our forms: your email address for the Weekly Quant Brief, strategy
              submission details on <code className="font-mono text-xs">/submit</code>,
              and sponsorship inquiries on <code className="font-mono text-xs">/sponsor</code>.
              Upvote preferences are stored locally in your browser via{" "}
              <code className="font-mono text-xs">localStorage</code>.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              2. How We Use &amp; Store Your Data
            </h2>
            <p className="mt-2">
              Submitted emails and form entries are stored securely in Cloudflare
              KV solely to deliver the newsletter, review submitted strategies, or
              respond to sponsorship requests. We never sell, rent, or trade your
              email address to third-party data brokers.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              3. Sponsorships &amp; Editorial Independence
            </h2>
            <p className="mt-2">
              Paid placements and fast-track listings are always labeled clearly
              as <strong>Sponsored</strong> or <strong>Featured Sponsor</strong>.
              Community upvotes and historical backtest metrics are never sold or
              altered for sponsors.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-zinc-950">
              4. Contact &amp; Data Deletion
            </h2>
            <p className="mt-2">
              To unsubscribe, request deletion of your stored email, report a data
              correction, or ask about sponsorships, please reach out via our{" "}
              <Link href="/sponsor#book" className="font-medium text-emerald-700 underline">
                contact &amp; sponsorship form
              </Link>{" "}
              or open an issue on{" "}
              <a
                href="https://github.com/mclintw/stratvault"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-emerald-700 underline"
              >
                github.com/mclintw/stratvault
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
