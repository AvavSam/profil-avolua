import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "lucide-react";
import { NewsList } from "@/components/berita/news-list";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getAllPublicNews } from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Berita | Profil Desa Avolua",
  description: "Berita terbaru dari Desa Avolua.",
};

export default async function BeritaPage() {
  if (!siteConfig.features.news) {
    notFound();
  }

  const berita = await getAllPublicNews("berita");

  return (
    <>
      <Navbar solidAtTop />
      <main className="flex-1 bg-gray-50 pt-16">
        <section className="py-16">
          <div className="container mx-auto px-4">
            <nav className="flex items-center gap-2 text-sm text-gray-500">
              <Link
                href="/#beranda"
                className="inline-flex items-center gap-1 hover:text-emerald-700"
              >
                <Home className="h-4 w-4" />
                Beranda
              </Link>
              <span>/</span>
              <span className="font-medium text-gray-900">Berita</span>
            </nav>

            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
                  Kabar Desa
                </span>
                <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
                  Berita Desa Avolua
                </h1>
                <p className="mt-4 text-gray-600">
                  Informasi terbaru tentang kegiatan, pelayanan, dan pembangunan
                  di Desa Avolua.
                </p>
              </div>
              <Link
                href="/pengumuman"
                className="inline-flex items-center justify-center rounded-full border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Lihat Pengumuman
              </Link>
            </div>

            <NewsList items={berita} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
