import { Building2, Target, Users, MapPin, Info } from "lucide-react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const adminLabels: Record<string, string> = {
  kecamatan: "Kecamatan",
  kabupaten: "Kabupaten",
  provinsi: "Provinsi",
  kodePos: "Kode Pos",
  jumlahDusun: "Jumlah Dusun",
  luasWilayah: "Luas Wilayah",
};

const borderLabels: Record<string, string> = {
  utara: "Utara",
  selatan: "Selatan",
  timur: "Timur",
  barat: "Barat",
};

function SectionHeader({
  icon: Icon,
  title,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div
        className={cn(
          "flex items-center justify-center w-10 h-10 rounded-lg",
          color
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
    </div>
  );
}

export function Profile() {
  return (
    <section id="profil" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Profil {profile.nama}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Informasi lengkap tentang sejarah, visi misi, struktur
            pemerintahan, dan data administratif {profile.nama}.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Sejarah */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <SectionHeader
              icon={Building2}
              title="Sejarah"
              color="bg-blue-50 text-blue-600"
            />
            <p className="text-gray-600 leading-relaxed">{profile.sejarah}</p>
          </div>

          {/* Visi & Misi */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <SectionHeader
              icon={Target}
              title="Visi & Misi"
              color="bg-emerald-50 text-emerald-600"
            />
            <div className="space-y-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Visi</h4>
                <p className="text-gray-600 leading-relaxed italic">
                  &ldquo;{profile.visi}&rdquo;
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Misi</h4>
                <ol className="space-y-3">
                  {profile.misi.map((item, index) => (
                    <li key={index} className="flex gap-3 text-gray-600">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* Struktur Pemerintahan */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <SectionHeader
              icon={Users}
              title="Struktur Pemerintahan"
              color="bg-purple-50 text-purple-600"
            />
            <div className="space-y-2">
              {profile.strukturPemerintahan.map((item, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center justify-between py-3 px-4 rounded-lg",
                    index === 0
                      ? "bg-purple-50 border border-purple-100"
                      : "bg-gray-50 border border-gray-100"
                  )}
                >
                  <span
                    className={cn(
                      "text-sm",
                      index === 0
                        ? "font-semibold text-purple-900"
                        : "font-medium text-gray-900"
                    )}
                  >
                    {item.jabatan}
                  </span>
                  <span
                    className={cn(
                      "text-sm",
                      index === 0
                        ? "font-semibold text-purple-700"
                        : "text-gray-600"
                    )}
                  >
                    {item.nama}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Batas Wilayah */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <SectionHeader
              icon={MapPin}
              title="Batas Wilayah"
              color="bg-amber-50 text-amber-600"
            />
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(profile.batasWilayah).map(([key, value]) => (
                <div
                  key={key}
                  className="p-4 rounded-lg bg-gray-50 border border-gray-100 text-center"
                >
                  <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    {borderLabels[key] ?? key}
                  </dt>
                  <dd className="text-sm font-semibold text-gray-900">
                    {value}
                  </dd>
                </div>
              ))}
            </div>
          </div>

          {/* Informasi Administratif */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <SectionHeader
              icon={Info}
              title="Informasi Administratif"
              color="bg-rose-50 text-rose-600"
            />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(profile.administrasi).map(([key, value]) => (
                <div
                  key={key}
                  className="p-4 rounded-lg bg-gray-50 border border-gray-100"
                >
                  <dt className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
                    {adminLabels[key] ?? key}
                  </dt>
                  <dd className="text-sm font-semibold text-gray-900">
                    {String(value)}
                  </dd>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
