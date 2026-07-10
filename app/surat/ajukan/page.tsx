import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Home } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Ajukan Surat | Profil Desa Avolua",
  description: "Form pengajuan surat online Desa Avolua.",
};

export default async function AjukanSuratPage() {
  if (!siteConfig.features.surat) {
    notFound();
  }

  const [{ LetterForm }, { getPublicLetterTypes }, { mergePublicLetterTypes }] =
    await Promise.all([
      import("@/components/surat/letter-form"),
      import("@/lib/public-api"),
      import("@/lib/letter-type-merge"),
    ]);
  const letterTypes = mergePublicLetterTypes(await getPublicLetterTypes());

  return (
    <section className="py-16">
      <div className="container mx-auto max-w-5xl px-4">
        <nav className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/#beranda" className="inline-flex items-center gap-1 hover:text-emerald-700">
            <Home className="h-4 w-4" />
            Beranda
          </Link>
          <span>/</span>
          <Link href="/surat" className="hover:text-emerald-700">
            Layanan Surat
          </Link>
          <span>/</span>
          <span className="font-medium text-gray-900">Ajukan</span>
        </nav>

        <div className="mt-8 max-w-3xl">
          <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            Form Pengajuan
          </span>
          <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
            Ajukan Surat Keterangan
          </h1>
          <p className="mt-4 text-gray-600">
            Isi formulir sesuai data dokumen. Pengajuan akan diteruskan ke admin
            desa untuk diverifikasi.
          </p>
        </div>

        <div className="mt-10">
          <Suspense fallback={<FormFallback />}>
            <LetterForm letterTypes={letterTypes} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

function FormFallback() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-600 shadow-sm">
      Memuat formulir pengajuan...
    </div>
  );
}
