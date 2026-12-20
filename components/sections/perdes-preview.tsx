import Link from "next/link";
import { ArrowRight, Download, FileText, Scale } from "lucide-react";
import type { PublicRegulation } from "@/lib/public-api";

interface PerdesPreviewProps {
  items: PublicRegulation[];
}

export function PerdesPreview({ items }: PerdesPreviewProps) {
  const previewItems = items.slice(0, 3);

  return (
    <section id="perdes" className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="rounded-3xl border border-emerald-200/80 bg-linear-to-br from-emerald-50 via-white to-teal-50/70 p-8 shadow-sm md:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
                <Scale className="h-4 w-4" />
                Dokumen Hukum Desa
              </span>
              <h2 className="mt-4 text-2xl font-bold text-gray-900 md:text-3xl">
                Peraturan Desa Avolua
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-600 md:text-base">
                Akses arsip resmi Peraturan Desa (Perdes) yang telah ditetapkan
                Pemerintah Desa Avolua secara terbuka dan mudah diunduh.
              </p>
            </div>

            <Link
              href="/peraturan-desa"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700"
            >
              Lihat Peraturan Desa
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {previewItems.length > 0 && (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {previewItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-emerald-100 bg-white/95 p-5 shadow-xs transition-all hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-700">
                      <FileText className="h-4 w-4 shrink-0" />
                      {item.nomor_perdes}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                      {item.tahun}
                    </span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 text-base font-bold text-gray-900">
                    {item.judul}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                    {item.tentang}
                  </p>
                  {item.download_url && (
                    <div className="mt-auto pt-4">
                      <a
                        href={item.download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                      >
                        <Download className="h-4 w-4" />
                        Unduh PDF
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
