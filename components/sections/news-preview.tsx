import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Megaphone, Newspaper } from "lucide-react";
import type { PublicNewsItem } from "@/lib/public-api";

interface NewsPreviewProps {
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

function NewsPreviewCard({ item }: { item: PublicNewsItem }) {
  const isAnnouncement = item.kategori === "pengumuman";

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md">
      <Link href={`/berita/${item.slug}`} className="block">
        <div className="relative aspect-[16/10] bg-emerald-900">
          {item.thumbnail_url ? (
            <Image
              src={item.thumbnail_url}
              alt={item.judul}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div
              className={
                isAnnouncement
                  ? "absolute inset-0 bg-linear-to-br from-blue-700 via-sky-700 to-emerald-700"
                  : "absolute inset-0 bg-linear-to-br from-emerald-700 via-teal-700 to-blue-800"
              }
            />
          )}
          <span
            className={
              isAnnouncement
                ? "absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-blue-800"
                : "absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-800"
            }
          >
            {isAnnouncement ? "Pengumuman" : "Berita"}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <CalendarDays className="h-4 w-4" />
          {formatDate(item.published_at)}
        </div>
        <h3 className="mt-3 line-clamp-2 text-lg font-bold text-gray-900">
          <Link href={`/berita/${item.slug}`} className="hover:text-emerald-700">
            {item.judul}
          </Link>
        </h3>
        {item.ringkasan && (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">
            {item.ringkasan}
          </p>
        )}
        <div className="mt-auto pt-4">
          <Link
            href={`/berita/${item.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Baca selengkapnya
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function NewsPreview({ items }: NewsPreviewProps) {
  const previewItems = items.slice(0, 3);

  return (
    <section id="berita" className="bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
              Kabar &amp; Pengumuman
            </span>
            <h2 className="mt-4 text-3xl font-bold text-gray-900 md:text-4xl">
              Berita &amp; Pengumuman Terbaru
            </h2>
            <p className="mt-3 text-gray-600">
              Informasi terkini mengenai kegiatan, pelayanan, dan pengumuman
              resmi Pemerintah Desa Avolua.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pengumuman"
              className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50"
            >
              <Megaphone className="h-4 w-4" />
              Pengumuman
            </Link>
            <Link
              href="/berita"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700"
            >
              Semua Berita
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {previewItems.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Newspaper className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm font-medium text-gray-700">
              Belum ada berita atau pengumuman yang dipublikasikan.
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Kunjungi halaman Berita atau Pengumuman untuk melihat pembaruan
              terbaru dari kantor desa.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {previewItems.map((item) => (
              <NewsPreviewCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
