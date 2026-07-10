export type GovernmentMember = {
  jabatan: string;
  nama: string;
  foto?: string | null;
};

export type ProfileData = {
  nama: string;
  alamat: string;
  sejarah: string;
  visi: string;
  misi: string[];
  strukturPemerintahan: GovernmentMember[];
  batasWilayah: {
    utara: string;
    selatan: string;
    timur: string;
    barat: string;
  };
  administrasi: {
    kecamatan: string;
    kabupaten: string;
    provinsi: string;
    kodePos: string;
    jumlahDusun: number;
    luasWilayah: string;
  };
};

export const profile: ProfileData = {
  nama: "Desa Avolua",
  alamat:
    "Jl. Trans Sulawesi No. 1, Avolua, Kec. Parigi Utara, Kabupaten Parigi Moutong, Sulawesi Tengah",
  sejarah: `Desa Avolua merupakan hasil pemekaran dari Desa Toboli Barat. Desa ini resmi ditetapkan sebagai desa definitif berdasarkan Peraturan Daerah Kabupaten Parigi Moutong No. 6 Tahun 2010 pada tanggal 23 September 2010. Terletak di Kecamatan Parigi Utara, Kabupaten Parigi Moutong, Sulawesi Tengah, Desa Avolua memiliki potensi alam yang melimpah, terutama sebagai kawasan pesisir dengan Pantai Avolua yang menjadi keunggulan wisata lokal.`,
  visi: "Bersama Membangun “Desa Mandiri” Yang Jujur, Adil, Sejahterah dan Berahlak",
  misi: [
    "Menurunkan Angka Peningkatan Stunting Melalui Penyediaan Sarana dan Prasarana Kesehatan dan Lingkungan Seperti \n a. Pembangunan Jamban/Wc Bagi Keluarga Miskin Disetiap Dusun b. Membangun Sistem Pengolahan air Limba Rumah Tanggah (Spal) c. Pemberian Makan Tambahan Yang Cukup Bagi Ibu Hamil dan Balita",
    "Penyediaan dan Peningkatan Rumah Tidak Layak Huni (RTLH) Bagi Masyarakat Disetiap Dusun Yakni Beda Rumah.",
    "Penyedian Lapangan Pekerjaan Serta Meningkatkan Ekonomi Bagi Masyarakat Miskin Dan Rentang (Disabilitas) Melaui : a. Kegiatan Padat karya Bagi Masyarakat Petani Seperti Pembukaan Lahan pertanian yang Tidak produktif Secara Kolompok,Pemberian Bibit Tanaman yang Sesuai Dengan Kondisi Geografis Desa. b. Penyediaan Karamba Ikan Bagi Nelayan. c. Penyediaan Alat Tangkap Ikan. d. Pemberian Bantuan Untuk kolompok Perempuan. e. Pembangunan Peningkatan Jalan Kantong Produksi dan Jalan Pemukiman",
    "Penyedian Fasilitas Sarana Dan prasarana bagi lembaga dan Keagamaan yang ada Didesa Seperti : a. Pembangunan Balai Adat Desa b. Penyedian Sound System (Pengeras Suara) Untuk Keperluan Keagamaan",
    "Pelayanan Prima Bagi Masyarakat DImulai Dari Tingkatan Rt,Dusun, Sampai Kepada Desa Tampa Diskriminasi dan Nepotisme",
    "Revitalisasi Badan Usaha Milik Desa (Bumdes)",
    "Pemberian Bantuan Pendidikan Pagi Anak Putus Sekolah",
    "Pembangunan Ekowisata Yang Sesuai Dengan Kondisi Desa.",
  ],
  strukturPemerintahan: [
    {
      jabatan: "Kepala Desa",
      nama: "Tamsil, S.T.",
      foto: "/images/profile/kepala-desa.jpg",
    },
    {
      jabatan: "Sekretaris Desa",
      nama: "Arwan. A",
      foto: "/images/profile/arwan.jpg",
    },
    { jabatan: "Kepala Urusan Keuangan", nama: "Masriani", foto: "/images/profile/masriani.jpg" },
    { jabatan: "Kepala Urusan Tata Usaha & Umum", nama: "Fitriani", foto: "/images/profile/fitriani.jpg" },
    { jabatan: "Kepala Seksi Pemerintahan", nama: "Sabran", foto: "/images/profile/sabran.jpg" },
    { jabatan: "Kepala Seksi Pelayanan", nama: "Moh. Ridwan", foto: "/images/profile/moh-ridwan.jpg" },
    { jabatan: "Kepala Seksi Kesejahteraan", nama: "Budiman", foto: "/images/profile/budiman.jpg" },
    { jabatan: "Kepala Dusun I", nama: "Iwan", foto: "/images/profile/iwan.jpg" },
    { jabatan: "Kepala Dusun II", nama: "Mohammad Irzan", foto: "/images/profile/mohammad-irzan.jpg" },
    { jabatan: "Kepala Dusun III", nama: "Risman", foto: "/images/profile/risman.jpg" },
  ],
  batasWilayah: {
    utara: "Desa Uevolo",
    selatan: "Desa Toboli",
    timur: "Desa Teluk Tomini",
    barat: "Desa Nupa Bomba",
  },
  administrasi: {
    kecamatan: "Parigi Utara",
    kabupaten: "Parigi Moutong",
    provinsi: "Sulawesi Tengah",
    kodePos: "94417",
    jumlahDusun: 3,
    luasWilayah: "± 30,8 km²",
  },
};
