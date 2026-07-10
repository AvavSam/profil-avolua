import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight, Home } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import {
  getPublicNewsList,
  type PublicNewsItem,
} from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Berita | Profil Desa Avolua",
  description: "Berita terbaru dari Desa Avolua.",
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

function Pagination({
  page,
  lastPage,
  basePath,
}: {
  page: number;
  lastPage: number;
  basePath: string;
}) {
  if (lastPage <= 1) return null;

  return (
    <div className="mt-10 flex items-center justify-center gap-3">
      {page > 1 && (
        <Link
          href={`${basePath}?page=${page - 1}`}
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <ChevronLeft className="h-4 w-4" />
          Sebelumnya
        </Link>
      )}
      <span className="text-sm text-gray-500">
        Halaman {page} dari {lastPage}
      </span>
      {page < lastPage && (
        <Link
          href={`${basePath}?page=${page + 1}`}
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Berikutnya
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default async function BeritaPage({ searchParams }: Props) {
  if (!siteConfig.features.news) {
    notFound();
  }

  const { page: pageParam } = await searchParams;
  const page = Number(pageParam ?? "1") || 1;
  const berita = await getPublicNewsList({ kategori: "berita", page });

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

            {berita.data.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-600">
                Belum ada berita yang dipublikasikan.
              </div>
            ) : (
              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {berita.data.map((item, index) => (
                  <NewsCard
                    key={item.id}
                    item={item}
                    eager={berita.current_page === 1 && index === 0}
                  />
                ))}
              </div>
            )}

            <Pagination
              page={berita.current_page}
              lastPage={berita.last_page}
              basePath="/berita"
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
