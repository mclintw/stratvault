import Link from "next/link";
import { TrendingUp, PlusCircle, Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-emerald-400 shadow-sm transition-transform group-hover:scale-105">
              <TrendingUp className="h-4.5 w-4.5" strokeWidth={2.25} />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold tracking-tight text-zinc-950">
                StratVault
              </span>
              <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80 sm:inline-block">
                US Equities & ETFs
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex">
            <Link href="/" className="transition-colors hover:text-zinc-950">
              Directory
            </Link>
            <Link
              href="/categories/momentum"
              className="transition-colors hover:text-zinc-950"
            >
              Momentum
            </Link>
            <Link
              href="/categories/mean-reversion"
              className="transition-colors hover:text-zinc-950"
            >
              Mean Reversion
            </Link>
            <Link
              href="/categories/asset-allocation"
              className="transition-colors hover:text-zinc-950"
            >
              Portfolios
            </Link>
            <Link
              href="/compare"
              className="transition-colors hover:text-zinc-950"
            >
              Compare
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/sponsor"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 shadow-2xs transition-all hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Sponsor</span>
          </Link>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-sm font-medium text-white shadow-2xs transition-all hover:bg-zinc-800"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Submit Strategy</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
