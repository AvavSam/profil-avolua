"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, FileText } from "lucide-react";
import type { PublicRegulation } from "@/lib/public-api";

const ITEMS_PER_PAGE = 12;

interface RegulationListProps {
  items: PublicRegulation[];
  years: number[];
}

export function RegulationList({ items, years }: RegulationListProps) {
  const [selectedYear, setSelectedYear] = useState("");
  const [page, setPage] = useState(1);

  const filteredItems = useMemo(() => {
    if (!selectedYear) {
      return items;
    }

    const parsedYear = Number(selectedYear);
    return items.filter((item) => item.tahun === parsedYear);
  }, [items, selectedYear]);

  const lastPage = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, lastPage);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const visibleItems = filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <>
      <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            Dokumen Hukum
          </span>
          <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
            Peraturan Desa
          </h1>
          <p className="mt-4 text-gray-600">
            Arsip Peraturan Desa Avolua yang telah dipublikasikan dan tersedia
            untuk diunduh.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-tahun-perdes" className="sr-only">
            Filter Tahun Peraturan Desa
          </label>
          <select
            id="filter-tahun-perdes"
            value={selectedYear}
            onChange={(event) => {
              setSelectedYear(event.target.value);
              setPage(1);
            }}
            className="rounded-full border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="">Semua Tahun</option>
            {years.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-10 space-y-4">
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
            Belum ada peraturan desa yang dipublikasikan.
          </div>
        ) : (
          visibleItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:border-emerald-300 hover:shadow-md sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-mono text-xs font-semibold text-emerald-700">
                    {item.nomor_perdes}
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    {item.judul}
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
                    {item.tentang}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-gray-500">
                    Tahun {item.tahun}
                  </p>
                </div>
              </div>
              <a
                href={item.download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                Unduh PDF
              </a>
            </article>
          ))
        )}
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
