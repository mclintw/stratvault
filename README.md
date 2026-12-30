# StratVault — US Stock & ETF Trading Strategies Directory

An open-source Next.js directory MVP modeled after modern indie directory businesses (`OpenAlternative.co`, `AgentUseCases.ai`), built for the high-CPM US equities & ETF quantitative research niche.

## Features Included
- **Homepage Directory (`/`)**: Instant search, multi-facet filtering (Category, Difficulty), sorting (Popular, Sharpe, Ref CAGR, Lowest Drawdown), Newsletter capture, Featured Sponsor Banner, and a Native Sponsored Card slot.
- **SEO Strategy Detail Pages (`/strategies/[slug]`)**: Plain-English entry/exit rules, position sizing, historical reference metrics & SVG equity curve, When It Works vs. When It Fails, copy-ready **Python (`yfinance`)** & **TradingView Pine Script v5** tabs, and sidebar sponsor slots.
- **Programmatic SEO Category Pages (`/categories/[category]`)**: Dedicated landing pages for Momentum, Mean Reversion, Asset Allocation, Trend Following, Factor Investing, and Volatility/Event strategies.
- **Monetization Pages**:
  - `/submit` — Free Community Submission + **\$199 Fast-Track Featured Listing** tier.
  - `/sponsor` — Transparent sponsorship packages (**\$500/wk Banner**, **\$350/wk Native Card**, **\$400/issue Newsletter**) ready for Stripe Payment Links.
- **Automation Pipeline (`scripts/`)**:
  - `scripts/add_strategy.py` — Validates and upserts new strategies into `src/data/strategies.json`.
  - `scripts/backtest_runner.py` — Runs reproducible `yfinance` backtests and outputs metrics JSON.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Launch Checklist (To Start Monetizing)
1. **Deploy**: Push to GitHub and deploy free on Vercel or Cloudflare Pages.
2. **Stripe Payment Links**: Create 4 Stripe Payment Links (\$199 Fast-Track, \$350 Card, \$400 Newsletter, \$500 Banner) and wire them into `src/app/submit/page.tsx` and `src/app/sponsor/page.tsx`.
3. **Newsletter**: Connect `src/components/NewsletterBox.tsx` to Beehiiv, ConvertKit, or Resend.
4. **Affiliate Links**: Update `src/data/sponsors.ts` with your TradingView, Polygon.io, Alpaca, or broker referral URLs.
5. **Scale Content**: Use `scripts/add_strategy.py` + `scripts/backtest_runner.py` to expand from 15 to 100+ strategies for long-tail SEO.
