import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Lacak Pengajuan Surat | Profil Desa Avolua",
  description:
    "Lacak status dan riwayat pengajuan surat online Desa Avolua.",
};

export default async function LacakSuratPage() {
  if (!siteConfig.features.surat) {
    notFound();
  }

  const { TrackingForm } = await import("@/components/surat/tracking-form");

  return (
    <section className="py-16">
      <div className="container mx-auto max-w-4xl px-4">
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
          <span className="font-medium text-gray-900">Lacak</span>
        </nav>

        <div className="mt-8 max-w-3xl">
          <span className="inline-flex rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            Pelacakan Surat
          </span>
          <h1 className="mt-4 text-3xl font-bold text-gray-900 md:text-5xl">
            Lacak Pengajuan Surat
          </h1>
          <p className="mt-4 text-gray-600">
            Cek satu pengajuan memakai kode pengajuan dan NIK, atau lihat
            seluruh riwayat pengajuan memakai NIK dan tanggal lahir.
          </p>
        </div>

        <div className="mt-10">
          <TrackingForm />
        </div>
      </div>
    </section>
  );
}
