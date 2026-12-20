"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import type { PublicNewsItem } from "@/lib/public-api";

const ITEMS_PER_PAGE = 9;

interface AnnouncementListProps {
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

export function AnnouncementList({ items }: AnnouncementListProps) {
  const [page, setPage] = useState(1);
  const lastPage = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, lastPage);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const visibleItems = items.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
        Belum ada pengumuman yang dipublikasikan.
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 space-y-4">
        {visibleItems.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <CalendarDays className="h-4 w-4" />
              {formatDate(item.published_at)}
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900">
              <Link href={`/berita/${item.slug}`} className="hover:text-blue-700">
                {item.judul}
              </Link>
            </h2>
            {item.ringkasan && (
              <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
                {item.ringkasan}
              </p>
            )}
          </article>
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
