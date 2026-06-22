import { Palmtree, Fish, Sprout, Music } from "lucide-react";
import { potentials } from "@/data/potentials";
import { cn } from "@/lib/utils";

const iconMap = {
  Palmtree,
  Fish,
  Sprout,
  Music,
} as const;

type IconName = keyof typeof iconMap;

const categoryColors: Record<string, string> = {
  Wisata: "bg-sky-100 text-sky-700",
  Ekonomi: "bg-amber-100 text-amber-700",
  "Sosial Budaya": "bg-rose-100 text-rose-700",
};

export function Potentials() {
  return (
    <section id="potensi" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Potensi Desa
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Berbagai potensi unggulan yang dimiliki Desa Avolua dalam bidang
            wisata, ekonomi, dan sosial budaya.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {potentials.map((item) => {
            const Icon = iconMap[item.icon as IconName];

            return (
              <div
                key={item.id}
                className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-emerald-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-100">
                    <Icon className="w-6 h-6" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {item.title}
                      </h3>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
                          categoryColors[item.category] ??
                            "bg-gray-100 text-gray-700"
                        )}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
