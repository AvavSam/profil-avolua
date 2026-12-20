import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Home } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { RegulationList } from "@/components/peraturan-desa/regulation-list";
import { getAllPublicRegulations } from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Peraturan Desa | Profil Desa Avolua",
  description: "Daftar peraturan desa Avolua yang dapat diunduh.",
};

function buildYearOptions(regulationYears: number[]) {
  const currentYear = new Date().getFullYear();
  const years = new Set<number>(regulationYears);

  for (let index = 0; index < 12; index += 1) {
    years.add(currentYear + 1 - index);
  }

  return Array.from(years).sort((a, b) => b - a);
}

export default async function PeraturanDesaPage() {
  if (!siteConfig.features.perdes) {
    notFound();
  }

  const peraturanDesa = await getAllPublicRegulations();
  const years = buildYearOptions(peraturanDesa.map((item) => item.tahun));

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
              <span className="font-medium text-gray-900">Peraturan Desa</span>
            </nav>

            <RegulationList items={peraturanDesa} years={years} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
