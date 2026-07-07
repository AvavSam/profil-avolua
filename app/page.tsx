import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Profile } from "@/components/sections/profile";
import { Statistics } from "@/components/sections/statistics";
import { VillageMap } from "@/components/sections/village-map";
import { Potentials } from "@/components/sections/potentials";
import { Gallery } from "@/components/sections/gallery";
import { LetterService } from "@/components/sections/letter-service";
import { Contact } from "@/components/sections/contact";
import { galleryItems, type GalleryItem } from "@/data/gallery";
import { statistics as fallbackStatistics } from "@/data/statistics";
import { mergePublicLetterTypes } from "@/lib/letter-type-merge";
import {
  getPublicGallery,
  getPublicLetterTypes,
  getPublicStatistics,
  type PublicGalleryItem,
  type PublicStatistics,
} from "@/lib/public-api";
import type { StatisticsData } from "@/components/sections/statistics";

export const dynamic = "force-dynamic";

function mapStatistics(apiStatistics: PublicStatistics | null): StatisticsData {
  if (!apiStatistics) {
    return fallbackStatistics;
  }

  const fallbackDusun = new Map(
    fallbackStatistics.perDusun.map((item) => [item.nama, item])
  );
  const perDusun = Object.entries(apiStatistics.per_dusun).map(
    ([nama, penduduk]) => ({
      nama,
      penduduk,
      kk: fallbackDusun.get(nama)?.kk ?? 0,
    })
  );
  const pendidikan = Object.entries(apiStatistics.per_pendidikan).map(
    ([jenjang, jumlah]) => ({
      jenjang,
      lakiLaki: 0,
      perempuan: 0,
      jumlah,
    })
  );
  const mataPencaharian = Object.entries(apiStatistics.per_pekerjaan).map(
    ([jenis, jumlah]) => ({
      jenis,
      lakiLaki: 0,
      perempuan: 0,
      jumlah,
    })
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

export default async function Home() {
  const [statistics, gallery, publicLetterTypes] = await Promise.all([
    getPublicStatistics(),
    getPublicGallery(8),
    getPublicLetterTypes(),
  ]);
  const mergedLetterTypes = mergePublicLetterTypes(publicLetterTypes);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Profile />
        <Statistics statistics={mapStatistics(statistics)} />
        <VillageMap />
        <Potentials />
        <Gallery items={mapGalleryItems(gallery.data)} />
        <LetterService letterTypes={mergedLetterTypes} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
