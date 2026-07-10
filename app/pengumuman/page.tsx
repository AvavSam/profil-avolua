import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Home } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicNewsList } from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Pengumuman | Profil Desa Avolua",
  description: "Pengumuman resmi Desa Avolua.",
};

type Props = {
  searchParams: Promise<{ page?: string }>;
};

function formatDate(value: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function PengumumanPage({ searchParams }: Props) {
  if (!siteConfig.features.news) {
    notFound();
  }

  const { page: pageParam } = await searchParams;
  const page = Number(pageParam ?? "1") || 1;
  const pengumuman = await getPublicNewsList({
    kategori: "pengumuman",
    page,
  });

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

            <div className="mt-10 space-y-4">
              {pengumuman.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
                  Belum ada pengumuman yang dipublikasikan.
                </div>
              ) : (
                pengumuman.data.map((item) => (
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
