import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { letterIcons, letterTypes, type LetterType } from "@/data/letter-types";

interface LetterTypeGridProps {
  items?: LetterType[];
  limit?: number;
  showAction?: boolean;
}

export function LetterTypeGrid({
  items = letterTypes,
  limit,
  showAction = true,
}: LetterTypeGridProps) {
  const displayItems = typeof limit === "number" ? items.slice(0, limit) : items;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {displayItems.map((letterType) => {
        const Icon = letterIcons[letterType.icon];

        return (
          <article
            key={letterType.code}
            className="group flex h-full flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-100">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-gray-900">
              {letterType.name}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
              {letterType.description}
            </p>
            {showAction && (
              <Link
                href={`/surat/ajukan?jenis=${letterType.code}`}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
              >
                Ajukan
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
