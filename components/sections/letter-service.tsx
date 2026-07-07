import Link from "next/link";
import { ArrowRight, Search, Send } from "lucide-react";
import {
  letterIcons,
  popularLetterTypes,
  type LetterType,
} from "@/data/letter-types";

export function LetterService({ letterTypes }: { letterTypes?: LetterType[] }) {
  const availableLetterTypes = letterTypes ?? popularLetterTypes;
  const popularItems = availableLetterTypes.filter(
    (letterType) => letterType.popular
  );
  const items = (popularItems.length > 0 ? popularItems : availableLetterTypes).slice(0, 4);

  return (
    <section id="surat" className="bg-white py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-700">
            Layanan Desa
          </span>
          <h2 className="mt-4 text-3xl font-bold text-gray-900 md:text-4xl">
            Layanan Pengajuan Surat Online
          </h2>
          <p className="mt-4 text-gray-600">
            Ajukan surat keterangan dari rumah, simpan nomor pengajuan, lalu
            lacak statusnya sampai surat siap diambil atau diunduh.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-2 lg:grid-cols-4">
          {items.map((letterType) => {
            const Icon = letterIcons[letterType.icon];

            return (
              <article
                key={letterType.code}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">
                  {letterType.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {letterType.description}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/surat"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-200 px-6 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 sm:w-auto"
          >
            Lihat Semua Layanan
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/surat/ajukan"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            Ajukan Sekarang
          </Link>
          <Link
            href="/surat/lacak"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 sm:w-auto"
          >
            <Search className="h-4 w-4" />
            Lacak Status Surat
          </Link>
        </div>
      </div>
    </section>
  );
}
