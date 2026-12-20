import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "lucide-react";
import { AnnouncementList } from "@/components/berita/announcement-list";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getAllPublicNews } from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Pengumuman | Profil Desa Avolua",
  description: "Pengumuman resmi Desa Avolua.",
};

export default async function PengumumanPage() {
  if (!siteConfig.features.news) {
    notFound();
  }

  const pengumuman = await getAllPublicNews("pengumuman");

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
              <span className="font-medium text-gray-900">Pengumuman</span>
            </nav>

            <div className="mt-8 max-w-3xl">
              <span className="inline-flex rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700">
                Informasi Resmi
              </span>
              <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
                Pengumuman Desa Avolua
              </h1>
              <p className="mt-4 text-gray-600">
                Informasi resmi dari pemerintah desa untuk warga dan masyarakat
                umum.
              </p>
            </div>

            <AnnouncementList items={pengumuman} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
