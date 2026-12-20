import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Profile } from "@/components/sections/profile";
import { Statistics } from "@/components/sections/statistics";
import { VillageMap } from "@/components/sections/village-map";
import { Gallery } from "@/components/sections/gallery";
import { Contact } from "@/components/sections/contact";
import { galleryItems, type GalleryItem } from "@/data/gallery";
import { profile as fallbackProfile, type ProfileData } from "@/data/profile";
import { statistics as fallbackStatistics } from "@/data/statistics";
import {
  getLatestPublicNews,
  getLatestPublicRegulations,
  getPublicGallery,
  getPublicLetterTypes,
  getPublicProfile,
  getPublicStatistics,
  type PublicGalleryItem,
  type PublicProfile,
  type PublicStatistics,
} from "@/lib/public-api";
import { siteConfig } from "@/lib/site-config";
import type { StatisticsData } from "@/components/sections/statistics";

function mapStatistics(apiStatistics: PublicStatistics | null): StatisticsData {
  if (!apiStatistics) {
    return fallbackStatistics;
  }

  const fallbackDusun = new Map(
    fallbackStatistics.perDusun.map((item) => [item.nama, item]),
  );
  const perDusun = Object.entries(apiStatistics.per_dusun).map(
    ([nama, penduduk]) => ({
      nama,
      penduduk,
      kk: fallbackDusun.get(nama)?.kk ?? 0,
    }),
  );
  const pendidikan = Object.entries(apiStatistics.per_pendidikan).map(
    ([jenjang, jumlah]) => ({
      jenjang,
      lakiLaki: 0,
      perempuan: 0,
      jumlah,
    }),
  );
  const mataPencaharian = Object.entries(apiStatistics.per_pekerjaan).map(
    ([jenis, jumlah]) => ({
      jenis,
      lakiLaki: 0,
      perempuan: 0,
      jumlah,
    }),
  );

  return {
    ...fallbackStatistics,
    totalPenduduk: apiStatistics.total_penduduk,
    lakiLaki: apiStatistics.laki_laki,
    perempuan: apiStatistics.perempuan,
    perDusun: perDusun.length > 0 ? perDusun : fallbackStatistics.perDusun,
    pendidikan:
      pendidikan.length > 0 ? pendidikan : fallbackStatistics.pendidikan,
    mataPencaharian:
      mataPencaharian.length > 0
        ? mataPencaharian
        : fallbackStatistics.mataPencaharian,
  };
}

function mapGalleryItems(apiItems: PublicGalleryItem[]): GalleryItem[] {
  if (apiItems.length === 0) {
    return galleryItems;
  }

  return apiItems.map((item, index) => {
    const fallback = galleryItems[index % galleryItems.length];

    return {
      id: item.id,
      title: item.judul,
      description: item.deskripsi ?? "Dokumentasi kegiatan Desa Avolua.",
      image: item.foto_url,
      gradient: fallback.gradient,
      iconBg: fallback.iconBg,
    };
  });
}

function mapProfile(apiProfile: PublicProfile | null): ProfileData {
  if (!apiProfile) {
    return fallbackProfile;
  }

  return {
    ...fallbackProfile,
    visi: apiProfile.visi,
    misi: apiProfile.misi.length > 0 ? apiProfile.misi : fallbackProfile.misi,
    strukturPemerintahan:
      apiProfile.struktur_pemerintahan.length > 0
        ? apiProfile.struktur_pemerintahan.map((member) => ({
            jabatan: member.jabatan,
            nama: member.nama,
            foto: member.foto_url,
          }))
        : fallbackProfile.strukturPemerintahan,
  };
}

export default async function Home() {
  const [
    profile,
    statistics,
    gallery,
    newsPreview,
    perdesPreview,
    letterService,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicStatistics(),
    getPublicGallery(8),
    siteConfig.features.news
      ? Promise.all([
          import("@/components/sections/news-preview"),
          getLatestPublicNews(3),
        ]).then(([{ NewsPreview }, items]) => <NewsPreview items={items} />)
      : Promise.resolve(null),
    siteConfig.features.perdes
      ? Promise.all([
          import("@/components/sections/perdes-preview"),
          getLatestPublicRegulations(3),
        ]).then(([{ PerdesPreview }, items]) => <PerdesPreview items={items} />)
      : Promise.resolve(null),
    siteConfig.features.surat
      ? Promise.all([
          import("@/components/sections/letter-service"),
          import("@/lib/letter-type-merge"),
          getPublicLetterTypes(),
        ]).then(([{ LetterService }, { mergePublicLetterTypes }, publicLetterTypes]) => (
          <LetterService letterTypes={mergePublicLetterTypes(publicLetterTypes)} />
        ))
      : Promise.resolve(null),
  ]);

  const resolvedProfile = mapProfile(profile);
  const resolvedStatistics = mapStatistics(statistics);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero profile={resolvedProfile} statistics={resolvedStatistics} />
        <Profile profile={resolvedProfile} />
        <Statistics statistics={resolvedStatistics} />
        <VillageMap />
        <Gallery items={mapGalleryItems(gallery.data)} />
        {newsPreview}
        {perdesPreview}
        {letterService}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
