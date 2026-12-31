"use client";

import { useState } from "react";
import { Check, Copy, Download, Terminal, Code2 } from "lucide-react";

interface CodeTabsProps {
  slug: string;
  pythonCode: string;
  pineScript: string;
}

export function CodeTabs({ slug, pythonCode, pineScript }: CodeTabsProps) {
  const [activeTab, setActiveTab] = useState<"python" | "pine">("python");
  const [copied, setCopied] = useState(false);

  const code = activeTab === "python" ? pythonCode : pineScript;
  const isPineStrategy = pineScript.includes("strategy(");
  const needsExternalData =
    !pythonCode.includes("yf.download") && !pythonCode.includes("yf.Ticker");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  }

  function handleDownload() {
    const ext = activeTab === "python" ? "py" : "pine";
    const blob = new Blob([code + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900/90 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("python")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "python"
                ? "bg-zinc-800 text-emerald-400"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>
              Python {needsExternalData ? "(Logic Template)" : "(yfinance)"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pine")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "pine"
                ? "bg-zinc-800 text-emerald-400"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>
              Pine v5 ({isPineStrategy ? "Strategy" : "Indicator"})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            aria-label={`Download ${activeTab === "python" ? "Python" : "Pine Script"} file`}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>.{activeTab === "python" ? "py" : "pine"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
