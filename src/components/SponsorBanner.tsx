import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { SponsorSlot } from "@/types/strategy";

export function SponsorBanner({ sponsor }: { sponsor: SponsorSlot }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/70 p-4 shadow-2xs sm:px-6 sm:py-4">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
                {sponsor.badge}
              </span>
              <span className="text-sm font-semibold text-zinc-950">
                {sponsor.name}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-600">{sponsor.tagline}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
          <Link
            href={sponsor.href}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition-all hover:bg-emerald-700"
          >
            <span>{sponsor.ctaText}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
