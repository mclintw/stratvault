# StratVault 專案交接手冊（Handoff Document）

> **更新日期**：2027-01-01  
> **專案定位**：美股與 ETF 量化交易策略開放研究目錄（對標 `OpenAlternative.co` / `AgentUseCases.ai` 模式）  
> **線上網址**：`https://stratvault.leadhigh.ai`  
> **GitHub 倉庫**：`https://github.com/mclintw/stratvault`（主分支 `main`）  
> **本機路徑**：`/Users/macstudio/Documents/AI/side projects/stratvault`

---

## 一、目前已完成狀態總覽

| 項目 | 狀態 | 說明 |
|---|---|---|
| **策略資料庫** | ✅ 60 個策略 | 涵蓋 6 大分類（Momentum 11 / Mean Reversion 10 / Asset Allocation 9 / Trend Following 10 / Factor-Value 10 / Volatility-Event 10），覆蓋 86+ 檔美股與 ETF |
| **真實歷史回測** | ✅ 22 個策略 | 14 個月線輪動/配置 + 8 個日線策略接入 Yahoo Finance 還原股價實測，保留精準最大回撤高點與谷底（全站 60 個策略圖表回撤誤差皆 `< 0.3%`） |
| **核心頁面（77 頁純靜態 SSR）** | ✅ 已上線 | 首頁 `/`、6 個分類 SEO 頁 `/categories/[category]`、60 個策略詳情頁 `/strategies/[slug]`、策略對比 `/compare`、贊助頁 `/sponsor`、投稿頁 `/submit`、隱私與聯絡 `/privacy`、自訂 404、`sitemap.xml`、`robots.txt` |
| **互動與研究功能** | ✅ 已完成 | 互動權益曲線 + 水下回撤圖（Hover 提示）、一鍵複製與下載 `.py` / `.pine`、URL 同步篩選（搜尋/分類/難度/頻率/Yahoo Backtested/排序）、2–3 策略疊圖對比與分享、手機版漢堡選單與堆疊卡片 |
| **資料收集後端** | ✅ Cloudflare KV | Edge Functions (`functions/api/subscribe.ts` & `functions/api/submit.ts`) 已綁定 `STRATVAULT_DATA` KV，訂閱與投稿／贊助單直接入庫 |
| **SEO 與搜尋引擎** | ✅ 已提交 GSC | `leadhigh.ai` 已完成 Google Search Console DNS 網域驗證，並已提交 `https://stratvault.leadhigh.ai/sitemap.xml`；全站含 `canonical`、`og:image` 與 `WebSite` JSON-LD |
| **自動化維護排程** | ✅ 已啟用運行 | `StratVault Weekly Maintainer`（每週六 `09:00 Asia/Taipei` 自動更新回測、新增策略、建置部署並回報 KV 名單） |

---

## 二、雲端資源與設定速查

### 1. Cloudflare（帳號：`mengchiaolin@gmail.com`）
* **Account ID**：`b014afa24dbb00673a0abcb90a3d11ae`
* **Zone (`leadhigh.ai`) ID**：`ba037be30c92b22d0f74ecfcb260b21e`
* **Pages 專案名稱**：`stratvault`（預設網域 `stratvault-3b3.pages.dev`）
* **自訂網域 & DNS**：`stratvault.leadhigh.ai` → CNAME `stratvault-3b3.pages.dev`（Proxied）
* **KV 命名空間**：`STRATVAULT_DATA`（Namespace ID：`2328dfc51be8450b95c48480c00ac8d6`，已綁定 Production 與 Preview）
  * KV 索引鍵：`subscribers:index`（電子報訂閱）、`submissions:index`（策略投稿）、`sponsors:index`（贊助洽詢）
  * 單筆資料鍵：`sub:<email>`、`strategy:<id>`、`sponsor:<id>`

### 2. Google Search Console
* **登入帳號**：`mengchiaolin@gmail.com`
* **已驗證資源**：`sc-domain:leadhigh.ai`（已於 Cloudflare DNS 寫入驗證 TXT 記錄，**請勿刪除**）
* **已提交 Sitemap**：`https://stratvault.leadhigh.ai/sitemap.xml`

### 3. 本機自動化排程（Antigravity Sidecar）
* **Sidecar ID**：`stratvault-weekly-maintainer`
* **設定檔路徑**：`/Users/macstudio/.gemini/config/sidecars/stratvault-weekly-maintainer/sidecar.json`
* **排程**：`CRON_TZ=Asia/Taipei 0 9 * * 6`（每週六早上 9:00，美股週五收盤並完成 Yahoo 還原股價結算後執行）

---

## 三、專案目錄結構與核心檔案

```text
stratvault/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # 首頁目錄
│   │   ├── layout.tsx                  # 全站 Metadata、Canonical、JSON-LD
│   │   ├── compare/page.tsx            # 策略疊圖對比頁 (/compare)
│   │   ├── sponsor/page.tsx            # 贊助方案與預約表單 (/sponsor?plan=card|banner|newsletter)
│   │   ├── submit/page.tsx             # 免費 / $199 快速置頂投稿頁 (/submit)
│   │   ├── privacy/page.tsx            # 隱私權政策與聯絡方式 (/privacy)
│   │   ├── not-found.tsx               # 自訂 404 頁
│   │   ├── categories/[category]/      # 6 個分類 SEO 落地頁
│   │   ├── strategies/[slug]/          # 60 個策略詳情頁
│   │   ├── sitemap.ts / robots.ts      # 靜態匯出 SEO 檔案
│   │   └── icon.svg                    # 品牌 Favicon
│   ├── components/
│   │   ├── DirectoryClient.tsx         # 搜尋、篩選、URL 同步、動態計數與分頁
│   │   ├── PerformanceCharts.tsx       # 互動權益曲線 + 水下回撤圖 (Hover Tooltip)
│   │   ├── CompareClient.tsx           # 2-3 策略疊圖、桌面對比表與手機堆疊卡
│   │   ├── CodeTabs.tsx                # Python / Pine Script v5 切換、複製與 .py/.pine 下載
│   │   ├── Navbar.tsx / Footer.tsx     # 響應式導覽列（含手機漢堡選單）與免責聲明
│   │   ├── NewsletterBox.tsx           # 電子報訂閱元件 (POST /api/subscribe)
│   │   └── StrategyCard.tsx / UpvoteButton.tsx / Sparkline.tsx / SponsorBanner.tsx
│   └── data/
│       ├── strategies.json             # 60 個策略主資料庫
│       ├── categories.ts               # 6 大分類與 SEO 文案
│       └── sponsors.ts                 # 贊助方案與招租版位設定
├── functions/api/
│   ├── subscribe.ts                    # Cloudflare Pages Function：寫入 KV (+ 選配 Beehiiv)
│   └── submit.ts                       # Cloudflare Pages Function：寫入 KV (+ 選配結帳跳轉)
├── scripts/
│   ├── backtest_runner.py              # 零套件依賴 Python Yahoo Finance 真實回測引擎
│   ├── add_strategy.py                 # 驗證並寫入新策略到 strategies.json
│   └── calibrate_curves.py             # 校準文獻策略 10 年曲線與回撤一致性
├── public/og-image.svg                 # 社群分享預覽圖
└── .env.example                        # 選配第三方串接環境變數清單
```

---

## 四、日常維運指令（接手者／Bot 標準 SOP）

```bash
cd "/Users/macstudio/Documents/AI/side projects/stratvault"

# 1. 更新 22 個美股 ETF 策略的 Yahoo Finance 最新真實回測
python3 scripts/backtest_runner.py --apply

# 2. 新增策略（先將新策略存成 JSON 陣列或物件）
python3 scripts/add_strategy.py path/to/new_strategies.json

# 3. 建置靜態匯出 (out/) 並驗證無誤
npm run build

# 4. 推送 GitHub 並部署至 Cloudflare Pages (https://stratvault.leadhigh.ai)
git add -A && git commit -m "Update strategies and backtests" && git push origin main
npx wrangler pages deploy out --project-name=stratvault --branch=main --commit-dirty=true
```

---

## 五、變現開關與後續成長待辦

### 1. 接上自動收款（台灣開發者推薦 **Polar.sh** 或 **Gumroad** / **Paddle**）
目前 `/sponsor` 與 `/submit` 表單皆已正常寫入 Cloudflare KV 不會漏單。想升級成**點按鈕直接刷卡收美金**，只需：
1. 在 Polar.sh（或 Gumroad / Paddle）建立 4 個結帳連結（\$199 置頂、\$500/wk Banner、\$350/wk 原生卡、\$400/期 電子報）。
2. 到 Cloudflare Pages → `stratvault` → **Settings → Environment variables** 填入：
   * `STRIPE_FEATURED_URL`
   * `STRIPE_SPONSOR_BANNER_URL`
   * `STRIPE_SPONSOR_CARD_URL`
   * `STRIPE_SPONSOR_NEWSLETTER_URL`
3. 未來若想把電子報名單同步至 Beehiiv，同樣在環境變數補上 `BEEHIIV_API_KEY` 與 `BEEHIIV_PUBLICATION_ID` 即可。

### 2. 上架真實贊助商素材
收到第一筆贊助後，修改 `src/data/sponsors.ts` 中的 `HOMEPAGE_SPONSOR` 或 `SIDEBAR_SPONSORS`（填入品牌名、一句話介紹與帶 UTM 的外連），重新 `npm run build` 並部署即可生效。

### 3. 建議的下一階段成長項目
* **持續擴充策略庫**：透過每週 Bot 穩定從 60 個累積到 150～300+ 個（吃滿長尾 SEO）。
* **社群分發引流**：每週把新上架的 1–2 個策略回測截圖與 `/compare` 連結發到 X (Twitter) / Reddit (`r/algotrading`, `r/ETFs`) 導流。
* **OG 圖優化**：目前 `public/og-image.svg` 為向量圖，日後可補轉一張 `1200×630` PNG 以確保 X / LinkedIn / Facebook 縮圖 100% 顯示。

---

## 六、合規與營運紅線（交接必讀）

1. **嚴守教育與歷史研究定位**：僅收錄公開文獻、經典大師法則與歷史回測研究，**絕不**發佈即時個股買賣訊號、報明牌或個人化投資建議。
2. **商業透明**：付費上架一律標示 `Featured Sponsor` 或 `Sponsored`，絕不與自然 `Popular` 或歷史績效指標混用。
3. **數據誠實**：Yahoo 實測策略標示 `Yahoo Backtest`（附更新日期），文獻參考策略標示 `Literature Reference`（10 年標準化示意軌跡），不混為一談。
