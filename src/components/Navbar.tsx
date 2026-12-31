"use client";

import { useState } from "react";
import Link from "next/link";
import { TrendingUp, PlusCircle, Sparkles, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Directory" },
  { href: "/categories/momentum", label: "Momentum" },
  { href: "/categories/mean-reversion", label: "Mean Reversion" },
  { href: "/categories/asset-allocation", label: "Portfolios" },
  { href: "/compare", label: "Compare" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-emerald-400 shadow-sm transition-transform group-hover:scale-105">
              <TrendingUp className="h-4.5 w-4.5" strokeWidth={2.25} />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold tracking-tight text-zinc-950">
                StratVault
              </span>
              <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/80 sm:inline-block">
                US Equities &amp; ETFs
              </span>
            </div>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-zinc-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/sponsor"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition-all hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 sm:px-3 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>Sponsor</span>
          </Link>
          <Link
            href="/submit"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white shadow-2xs transition-all hover:bg-zinc-800 sm:px-3.5 sm:text-sm"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Submit</span>
            <span className="hidden sm:inline">Strategy</span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 md:hidden"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
