import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Home, UserRound } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicNewsDetail, getPublicNewsSlugs } from "@/lib/public-api";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { siteConfig } from "@/lib/site-config";

const PLACEHOLDER_SLUGS = new Set(["__disabled", "__empty"]);

type Props = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  if (!siteConfig.features.news) {
    return [{ slug: "__disabled" }];
  }

  const slugs = await getPublicNewsSlugs();

  if (slugs.length === 0) {
    return [{ slug: "__empty" }];
  }

  return slugs.map((slug) => ({ slug }));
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!siteConfig.features.news) {
    return {
      title: "Berita Tidak Ditemukan | Profil Desa Avolua",
    };
  }

  const { slug } = await params;

  if (PLACEHOLDER_SLUGS.has(slug)) {
    return {
      title: "Berita Tidak Ditemukan | Profil Desa Avolua",
    };
  }

  const berita = await getPublicNewsDetail(slug);

  if (!berita) {
    return {
      title: "Berita Tidak Ditemukan | Profil Desa Avolua",
    };
  }

  return {
    title: `${berita.judul} | Profil Desa Avolua`,
    description: berita.ringkasan ?? "Berita Desa Avolua.",
  };
}

export default async function BeritaDetailPage({ params }: Props) {
  if (!siteConfig.features.news) {
    notFound();
  }

  const { slug } = await params;

  if (PLACEHOLDER_SLUGS.has(slug)) {
    notFound();
  }

  const berita = await getPublicNewsDetail(slug);

  if (!berita) {
    notFound();
  }

  const sanitizedBody = sanitizeHtml(berita.isi);
  const isAnnouncement = berita.kategori === "pengumuman";
  const categoryLabel = isAnnouncement ? "Pengumuman" : "Berita";
  const categoryHref = isAnnouncement ? "/pengumuman" : "/berita";

  return (
    <>
      <Navbar solidAtTop />
      <main className="flex-1 bg-white pt-16">
        <article>
          <div className="bg-gray-50 py-10">
            <div className="container mx-auto max-w-4xl px-4">
              <nav className="flex items-center gap-2 text-sm text-gray-500">
                <Link href="/#beranda" className="inline-flex items-center gap-1 hover:text-emerald-700">
                  <Home className="h-4 w-4" />
                  Beranda
                </Link>
                <span>/</span>
                <Link href={categoryHref} className="hover:text-emerald-700">
                  {categoryLabel}
                </Link>
                <span>/</span>
                <span className="truncate font-medium text-gray-900">
                  {berita.judul}
                </span>
              </nav>

              <div className="mt-8">
                <span
                  className={
                    isAnnouncement
                      ? "inline-flex rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700"
                      : "inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700"
                  }
                >
                  {categoryLabel}
                </span>
                <h1 className="mt-4 text-3xl font-bold leading-tight text-gray-900 md:text-5xl">
                  {berita.judul}
                </h1>
                <div className="mt-5 flex flex-wrap gap-4 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    {formatDate(berita.published_at)}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <UserRound className="h-4 w-4" />
                    {berita.author.name ?? "Admin Desa"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {berita.thumbnail_url && (
            <div className="container mx-auto max-w-5xl px-4 pt-10">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100 shadow-xl shadow-gray-900/10">
                <Image
                  src={berita.thumbnail_url}
                  alt={berita.judul}
                  fill
                  loading="eager"
                  preload
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          <div className="container mx-auto max-w-3xl px-4 py-12">
            <div
              className="text-base leading-8 text-gray-700 [&_a]:text-emerald-700 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:mb-2 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-5 [&_strong]:font-semibold [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: sanitizedBody }}
            />
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
