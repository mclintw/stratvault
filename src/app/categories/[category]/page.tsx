import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { CATEGORIES, getCategoryById } from "@/data/categories";
import { getAllStrategies } from "@/lib/strategies";
import { DirectoryClient } from "@/components/DirectoryClient";
import { StrategyCategoryId } from "@/types/strategy";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const meta = getCategoryById(category);
  if (!meta) return { title: "Category Not Found" };
  return {
    title: meta.seoTitle,
    description: meta.seoDescription,
    alternates: {
      canonical: `/categories/${meta.id}`,
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = getCategoryById(category);
  if (!meta) notFound();

  const allStrategies = getAllStrategies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Full Directory</span>
      </Link>

      <div className="mt-5 max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
          Category Collection
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          {meta.seoTitle}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-600">
          {meta.description}
        </p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl bg-zinc-100" />
          }
        >
          <DirectoryClient
            strategies={allStrategies}
            initialCategory={meta.id as StrategyCategoryId}
          />
        </Suspense>
      </div>
    </div>
  );
}
