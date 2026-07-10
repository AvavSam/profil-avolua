import Image from "next/image";
import {
  Building2,
  Target,
  Users,
  MapPin,
  Info,
  UserRound,
  ListChecks,
} from "lucide-react";
import type { GovernmentMember, ProfileData } from "@/data/profile";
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
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  color: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 mb-6", className)}>
      <div
        className={cn(
          "flex items-center justify-center w-10 h-10 rounded-lg",
          color,
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
    </div>
  );
}

type MissionContent = {
  lead: string;
  details: string[];
};

function formatMissionText(text: string): MissionContent {
  const normalizedText = text.replace(/\s+/g, " ").trim();
  const detailMatches = Array.from(
    normalizedText.matchAll(/[a-z]\.\s+(.+?)(?=\s+[a-z]\.\s+|$)/gi),
  );

  if (detailMatches.length === 0) {
    return {
      lead: normalizedText,
      details: [],
    };
  }

  const firstDetailIndex = detailMatches[0].index ?? normalizedText.length;

  return {
    lead: normalizedText.slice(0, firstDetailIndex).trim(),
    details: detailMatches.map((match) => match[1].trim()),
  };
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function GovernmentPhoto({
  member,
  villageName,
  className,
  sizes,
}: {
  member: GovernmentMember;
  villageName: string;
  className?: string;
  sizes: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl bg-purple-100",
        className,
      )}
    >
      {"foto" in member && member.foto ? (
        <Image
          src={member.foto}
          alt={`Foto ${member.nama}, ${member.jabatan} ${villageName}`}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-linear-to-br from-purple-50 to-indigo-100 text-purple-700">
          <UserRound className="mb-2 size-7 text-purple-500" />
          <span className="text-lg font-bold">{getInitials(member.nama)}</span>
        </div>
      )}
    </div>
  );
}

function GovernmentMemberCard({
  member,
  villageName,
}: {
  member: GovernmentMember;
  villageName: string;
}) {
  return (
    <article className="group rounded-xl border border-gray-100 bg-white p-3 transition-colors hover:border-purple-200 hover:bg-purple-50/40">
      <GovernmentPhoto
        member={member}
        villageName={villageName}
        className="aspect-4/5 w-full"
        sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 180px"
      />
      <div className="pt-4">
        <p className="text-sm font-semibold leading-snug text-gray-950">
          {member.nama}
        </p>
        <p className="mt-1 text-xs font-medium leading-snug text-purple-700">
          {member.jabatan}
        </p>
      </div>
    </article>
  );
}

function MissionItem({ item, index }: { item: string; index: number }) {
  const mission = formatMissionText(item);

  return (
    <li className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
      <div className="flex gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
          {index + 1}
        </span>
        <div className="min-w-0">
          <p className="text-sm leading-6 text-gray-700">{mission.lead}</p>
          {mission.details.length > 0 && (
            <div className="mt-3 grid gap-2">
              {mission.details.map((detail, detailIndex) => (
                <p
                  key={detailIndex}
                  className="rounded-lg bg-white px-3 py-2 text-xs leading-5 text-emerald-900"
                >
                  {detail}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export function Profile({ profile }: { profile: ProfileData }) {
  const kepalaDesa = profile.strukturPemerintahan[0] ?? null;
  const perangkatDesa = profile.strukturPemerintahan.slice(1);

  return (
    <section id="profil" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Profil {profile.nama}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Informasi lengkap tentang sejarah, visi misi, struktur pemerintahan,
            dan data administratif {profile.nama}.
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

          {/* Visi */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <SectionHeader
              icon={Target}
              title="Visi"
              color="bg-emerald-50 text-emerald-600"
            />
            <blockquote className="rounded-xl bg-emerald-50 p-5 text-lg font-semibold leading-8 text-emerald-950">
              &ldquo;{profile.visi}&rdquo;
            </blockquote>
            <p className="mt-4 text-sm leading-6 text-gray-600">
              Visi ini menjadi arah kerja pemerintah desa dalam pelayanan
              masyarakat dan pembangunan wilayah.
            </p>
          </div>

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

          {/* Misi */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-200 md:p-8">
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                icon={ListChecks}
                title="Misi"
                color="bg-emerald-50 text-emerald-600"
                className="mb-0"
              />
              <p className="max-w-xl text-sm leading-6 text-gray-600 md:text-right">
                Program prioritas pemerintah desa untuk kesehatan, hunian,
                ekonomi, pelayanan, kelembagaan, pendidikan, dan ekowisata.
              </p>
            </div>
            <ol className="grid gap-4 lg:grid-cols-2">
              {profile.misi.map((item, index) => (
                <MissionItem key={index} item={item} index={index} />
              ))}
            </ol>
          </div>

          {/* Struktur Pemerintahan */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-200 md:p-8">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                icon={Users}
                title="Struktur Pemerintahan"
                color="bg-purple-50 text-purple-600"
                className="mb-0"
              />
              <p className="max-w-xl text-sm leading-6 text-gray-600 md:text-right">
                Aparatur pemerintah desa yang menjalankan pelayanan,
                administrasi, dan pendampingan masyarakat {profile.nama}.
              </p>
            </div>

            {kepalaDesa && (
              <div className="mb-6 overflow-hidden rounded-xl bg-purple-950 text-white">
                <div className="grid gap-0 md:grid-cols-[240px_1fr]">
                  <GovernmentPhoto
                    member={kepalaDesa}
                    villageName={profile.nama}
                    className="aspect-4/5 rounded-none bg-purple-900 md:aspect-auto md:min-h-[300px]"
                    sizes="(max-width: 768px) 100vw, 240px"
                  />
                  <div className="flex min-w-0 flex-col justify-center p-6 md:p-8">
                    <p className="text-sm font-semibold text-purple-200">
                      {kepalaDesa.jabatan}
                    </p>
                    <h4 className="mt-2 text-3xl font-bold leading-tight text-white md:text-4xl">
                      {kepalaDesa.nama}
                    </h4>
                    <p className="mt-4 max-w-2xl text-sm leading-6 text-purple-100 md:text-base">
                      Pimpinan Pemerintah {profile.nama} dalam pelayanan,
                      pembangunan, dan pemberdayaan masyarakat desa.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {perangkatDesa.map((item, index) => (
                <GovernmentMemberCard
                  key={index}
                  member={item}
                  villageName={profile.nama}
                />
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
