import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, FileText, Home } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicRegulations } from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Peraturan Desa | Profil Desa Avolua",
  description: "Daftar peraturan desa Avolua yang dapat diunduh.",
};

type Props = {
  searchParams: Promise<{ tahun?: string; page?: string }>;
};

function yearOptions() {
  const currentYear = new Date().getFullYear();

  return Array.from({ length: 12 }, (_, index) => currentYear + 1 - index);
}

export default async function PeraturanDesaPage({ searchParams }: Props) {
  if (!siteConfig.features.perdes) {
    notFound();
  }

  const { tahun, page: pageParam } = await searchParams;
  const page = Number(pageParam ?? "1") || 1;
  const peraturanDesa = await getPublicRegulations({ tahun, page });

  return (
    <>
      <Navbar solidAtTop />
      <main className="flex-1 bg-gray-50 pt-16">
        <section className="py-16">
          <div className="container mx-auto px-4">
            <nav className="flex items-center gap-2 text-sm text-gray-500">
              <Link href="/#beranda" className="inline-flex items-center gap-1 hover:text-emerald-700">
                <Home className="h-4 w-4" />
                Beranda
              </Link>
              <span>/</span>
              <span className="font-medium text-gray-900">Peraturan Desa</span>
            </nav>

            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
                  Dokumen Hukum
                </span>
                <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
                  Peraturan Desa
                </h1>
                <p className="mt-4 text-gray-600">
                  Arsip Peraturan Desa Avolua yang telah dipublikasikan dan
                  tersedia untuk diunduh.
                </p>
              </div>

              <form className="flex gap-2" action="/peraturan-desa">
                <select
                  name="tahun"
                  defaultValue={tahun ?? ""}
                  className="rounded-full border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                >
                  <option value="">Semua Tahun</option>
                  {yearOptions().map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <button className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
                  Filter
                </button>
              </form>
            </div>

            <div className="mt-10 space-y-4">
              {peraturanDesa.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
                  Belum ada peraturan desa yang dipublikasikan.
                </div>
              ) : (
                peraturanDesa.data.map((item) => (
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
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4" />
                      Unduh PDF
                    </a>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
