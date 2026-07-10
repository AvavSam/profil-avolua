import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Home } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Layanan Surat | Profil Desa Avolua",
  description: "Daftar layanan pengajuan surat online Desa Avolua.",
};

export default async function SuratPage() {
  if (!siteConfig.features.surat) {
    notFound();
  }

  const [{ LetterTypeGrid }, { getPublicLetterTypes }, { mergePublicLetterTypes }] =
    await Promise.all([
      import("@/components/surat/letter-type-grid"),
      import("@/lib/public-api"),
      import("@/lib/letter-type-merge"),
    ]);
  const letterTypes = mergePublicLetterTypes(await getPublicLetterTypes());

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/#beranda" className="inline-flex items-center gap-1 hover:text-emerald-700">
            <Home className="h-4 w-4" />
            Beranda
          </Link>
          <span>/</span>
          <span className="font-medium text-gray-900">Layanan Surat</span>
        </nav>

        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
              Layanan Administrasi
            </span>
            <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
              Pengajuan Surat Online Desa Avolua
            </h1>
            <p className="mt-4 text-gray-600">
              Pilih jenis surat yang dibutuhkan, lengkapi data pemohon, lalu
              simpan nomor pengajuan untuk melacak statusnya.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/surat/ajukan"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Ajukan Sekarang
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/surat/lacak"
              className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
            >
              Lacak Status
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <LetterTypeGrid items={letterTypes} />
        </div>
      </div>
    </section>
  );
}
