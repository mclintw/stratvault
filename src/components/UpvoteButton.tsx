"use client";

import { useEffect, useState } from "react";
import { ArrowBigUp } from "lucide-react";

export function UpvoteButton({
  slug,
  name,
  initialCount,
}: {
  slug: string;
  name?: string;
  initialCount: number;
}) {
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`sv-upvote-${slug}`);
      if (saved === "1") setVoted(true);
    } catch {
      // ignore storage errors
    }
  }, [slug]);

  function toggleVote() {
    const next = !voted;
    setVoted(next);
    try {
      localStorage.setItem(`sv-upvote-${slug}`, next ? "1" : "0");
    } catch {
      // ignore
    }
  }

  const count = initialCount + (voted ? 1 : 0);

  return (
    <button
      type="button"
      onClick={toggleVote}
      aria-pressed={voted}
      aria-label={`Upvote ${name ?? slug} (${count} votes)`}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
        voted
          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
          : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
      }`}
    >
      <ArrowBigUp
        className={`h-4 w-4 ${voted ? "fill-emerald-600 text-emerald-600" : "text-zinc-600"}`}
      />
      <span className="font-mono tabular-nums">{count}</span>
    </button>
  );
}
