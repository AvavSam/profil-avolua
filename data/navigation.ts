import { siteConfig } from "@/lib/site-config";

type FeatureKey = keyof typeof siteConfig.features;

type NavigationItem = {
  label: string;
  href: string;
  feature?: FeatureKey;
};

const navigationItems: NavigationItem[] = [
  { label: "Beranda", href: "#beranda" },
  { label: "Profil", href: "#profil" },
  { label: "Statistik", href: "#statistik" },
  { label: "Peta", href: "#peta" },
  { label: "Berita", href: "/berita", feature: "news" },
  { label: "Pengumuman", href: "/pengumuman", feature: "news" },
  { label: "Perdes", href: "/peraturan-desa", feature: "perdes" },
  { label: "Layanan Surat", href: "#surat", feature: "surat" },
  { label: "Kontak", href: "#kontak" },
];

export const navigation = navigationItems
  .filter((item) => !item.feature || siteConfig.features[item.feature])
  .map((item) => ({ label: item.label, href: item.href }));
