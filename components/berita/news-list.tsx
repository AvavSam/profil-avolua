"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicNewsItem } from "@/lib/public-api";

const ITEMS_PER_PAGE = 9;

interface NewsListProps {
  items: PublicNewsItem[];
}

function formatDate(value: string | null) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function NewsCard({
  item,
  eager = false,
}: {
  item: PublicNewsItem;
  eager?: boolean;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md">
      <Link href={`/berita/${item.slug}`} className="block">
        <div className="relative aspect-[16/10] bg-emerald-900">
          {item.thumbnail_url ? (
            <Image
              src={item.thumbnail_url}
              alt={item.judul}
              fill
              loading={eager ? "eager" : "lazy"}
              preload={eager}
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-emerald-700 via-teal-700 to-blue-800" />
          )}
          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-800">
            Berita
          </div>
        </div>
      </Link>
      <div className="p-5">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <CalendarDays className="h-4 w-4" />
          {formatDate(item.published_at)}
        </div>
        <h2 className="mt-3 line-clamp-2 text-xl font-bold text-gray-900">
          <Link href={`/berita/${item.slug}`} className="hover:text-emerald-700">
            {item.judul}
          </Link>
        </h2>
        {item.ringkasan && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
            {item.ringkasan}
          </p>
        )}
      </div>
    </article>
  );
}

export function NewsList({ items }: NewsListProps) {
  const [page, setPage] = useState(1);
  const lastPage = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, lastPage);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const visibleItems = items.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
        Belum ada berita yang dipublikasikan.
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item, index) => (
          <NewsCard
            key={item.id}
            item={item}
            eager={currentPage === 1 && index === 0}
          />
        ))}
      </div>

      {lastPage > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          {currentPage > 1 && (
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>
          )}
          <span className="text-sm text-gray-500">
            Halaman {currentPage} dari {lastPage}
          </span>
          {currentPage < lastPage && (
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(lastPage, value + 1))}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
