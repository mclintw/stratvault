import Link from "next/link";
import { TrendingUp, ShieldAlert } from "lucide-react";
import { CATEGORIES } from "@/data/categories";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-emerald-400">
                <TrendingUp className="h-4 w-4" />
              </div>
              <span className="text-base font-semibold tracking-tight text-zinc-950">
                StratVault
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600">
              An open research directory of systematic US stock and ETF trading
              strategies—structured with plain-English rules, published
              historical references, Python scripts, and TradingView Pine Script.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
              Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.id}`}
                    className="transition-colors hover:text-zinc-950"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
              Directory
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/" className="hover:text-zinc-950">
                  All Strategies
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-zinc-950">
                  Compare Strategies
                </Link>
              </li>
              <li>
                <Link href="/submit" className="hover:text-zinc-950">
                  Submit a Strategy
                </Link>
              </li>
              <li>
                <Link href="/sponsor" className="hover:text-zinc-950">
                  Sponsor & Advertise
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-zinc-950">
                  Privacy Policy & Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Educational & Legal Compliance Disclaimer */}
        <div className="mt-10 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-600">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
            <p>
              <strong className="font-semibold text-zinc-800">
                Educational & Research Disclaimer:
              </strong>{" "}
              StratVault is a quantitative research and software education
              directory. Nothing on this website constitutes financial,
              investment, legal, or tax advice, nor a recommendation to buy or
              sell any security. Historical reference metrics are illustrative
              summaries compiled from public literature and past performance does
              not guarantee future results. Always run independent backtests
              accounting for slippage, commissions, and taxes before risking
              capital.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-zinc-100 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} StratVault. Built for systematic US market researchers.</p>
          <p>Some outbound tool links may be partner or sponsor links.</p>
        </div>
      </div>
    </footer>
  );
}
