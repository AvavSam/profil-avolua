export type GalleryItem = {
  id: number;
  title: string;
  description: string;
  image: string | null;
  gradient: string;
  iconBg: string;
};

export const galleryItems: GalleryItem[] = [
  {
    id: 1,
    title: "Pantai Avolua",
    description: "Keindahan pantai dengan pasir putih dan air jernih",
    image: null, // ganti dengan "/images/gallery/pantai-avolua.jpg"
    gradient: "from-cyan-400 to-blue-600",
    iconBg: "bg-cyan-500/20",
  },
  {
    id: 2,
    title: "Kegiatan Masyarakat",
    description: "Aktivitas gotong royong dan kebersamaan warga",
    image: null, // ganti dengan "/images/gallery/kegiatan-masyarakat.jpg"
    gradient: "from-amber-400 to-orange-600",
    iconBg: "bg-amber-500/20",
  },
  {
    id: 3,
    title: "Fasilitas Desa",
    description: "Infrastruktur dan fasilitas publik desa",
    image: null, // ganti dengan "/images/gallery/fasilitas-desa.jpg"
    gradient: "from-emerald-400 to-green-600",
    iconBg: "bg-emerald-500/20",
  },
  {
    id: 4,
    title: "Panorama Desa",
    description: "Pemandangan alam dan lanskap desa",
    image: null, // ganti dengan "/images/gallery/panorama-desa.jpg"
    gradient: "from-violet-400 to-purple-600",
    iconBg: "bg-violet-500/20",
  },
  {
    id: 5,
    title: "Aktivitas Nelayan",
    description: "Keseharian nelayan di pesisir Avolua",
    image: null, // ganti dengan "/images/gallery/aktivitas-nelayan.jpg"
    gradient: "from-rose-400 to-red-600",
    iconBg: "bg-rose-500/20",
  },
  {
    id: 6,
    title: "Tradisi Lokal",
    description: "Adat istiadat dan budaya setempat",
    image: null, // ganti dengan "/images/gallery/tradisi-lokal.jpg"
    gradient: "from-teal-400 to-cyan-600",
    iconBg: "bg-teal-500/20",
  },
];

export const heroConfig = {
  backgroundImage: "/images/hero/hero-bg.jpg",
  overlayOpacity: 0.6,
};
