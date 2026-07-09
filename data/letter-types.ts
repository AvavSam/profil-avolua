import {
  BadgeCheck,
  BriefcaseBusiness,
  FileQuestion,
  HeartHandshake,
  Home,
  Landmark,
  MapPinned,
  ShieldCheck,
  UserRoundPlus,
  UsersRound,
  Workflow,
} from "lucide-react";

export type LetterTypeCode =
  | "domisili"
  | "pindah-datang"
  | "kelahiran"
  | "kematian"
  | "beda-nama"
  | "tidak-mampu"
  | "usaha"
  | "pengantar-nikah"
  | "pengantar-skck"
  | "pengantar-kehilangan"
  | "ahli-waris"
  | "surat-tanah"
  | "surat-hibah";

export type AdditionalFieldType = "text" | "date" | "number" | "textarea" | "select";

export type AdditionalField = {
  name: string;
  label: string;
  type: AdditionalFieldType;
  placeholder: string;
  isRequired?: boolean;
  options?: string[];
};

export type LetterType = {
  code: LetterTypeCode;
  name: string;
  description: string;
  icon: keyof typeof letterIcons;
  popular?: boolean;
  fields: AdditionalField[];
};

export const letterIcons = {
  BadgeCheck,
  BriefcaseBusiness,
  FileQuestion,
  HeartHandshake,
  Home,
  Landmark,
  MapPinned,
  ShieldCheck,
  UserRoundPlus,
  UsersRound,
  Workflow,
};

export const letterTypes: LetterType[] = [
  {
    code: "domisili",
    name: "Surat Keterangan Domisili",
    description: "Keterangan tempat tinggal warga di wilayah Desa Avolua.",
    icon: "Home",
    popular: true,
    fields: [],
  },
  {
    code: "pindah-datang",
    name: "Surat Keterangan Pindah/Datang",
    description: "Pengantar administrasi untuk perpindahan atau kedatangan penduduk.",
    icon: "MapPinned",
    fields: [
      {
        name: "asal_daerah",
        label: "Asal daerah",
        type: "text",
        placeholder: "Contoh: Desa Ampibabo",
      },
      {
        name: "tujuan_pindah",
        label: "Tujuan pindah",
        type: "text",
        placeholder: "Contoh: Palu Barat",
      },
    ],
  },
  {
    code: "kelahiran",
    name: "Surat Keterangan Kelahiran",
    description: "Keterangan kelahiran untuk kebutuhan administrasi keluarga.",
    icon: "UserRoundPlus",
    popular: true,
    fields: [
      {
        name: "nama_bayi",
        label: "Nama bayi",
        type: "text",
        placeholder: "Nama lengkap bayi",
      },
      {
        name: "tanggal_lahir",
        label: "Tanggal lahir",
        type: "date",
        placeholder: "",
      },
      {
        name: "nama_ayah",
        label: "Nama ayah",
        type: "text",
        placeholder: "Nama lengkap ayah",
      },
      {
        name: "nama_ibu",
        label: "Nama ibu",
        type: "text",
        placeholder: "Nama lengkap ibu",
      },
    ],
  },
  {
    code: "kematian",
    name: "Surat Keterangan Kematian",
    description: "Keterangan kematian warga untuk keperluan dokumen keluarga.",
    icon: "HeartHandshake",
    fields: [
      {
        name: "nama_almarhum",
        label: "Nama almarhum/ah",
        type: "text",
        placeholder: "Nama lengkap almarhum/ah",
      },
      {
        name: "tanggal_lahir_almarhum",
        label: "Tanggal lahir almarhum/ah",
        type: "date",
        placeholder: "",
      },
      {
        name: "tanggal_meninggal",
        label: "Tanggal meninggal",
        type: "date",
        placeholder: "",
      },
      {
        name: "penyebab_meninggal",
        label: "Penyebab meninggal",
        type: "text",
        placeholder: "Contoh: Sakit",
      },
    ],
  },
  {
    code: "beda-nama",
    name: "Surat Keterangan Beda Nama",
    description: "Keterangan perbedaan nama pada dua dokumen administrasi.",
    icon: "FileQuestion",
    fields: [
      {
        name: "nama_dokumen_1",
        label: "Nama di dokumen 1",
        type: "text",
        placeholder: "Nama sesuai dokumen pertama",
      },
      {
        name: "nama_dokumen_2",
        label: "Nama di dokumen 2",
        type: "text",
        placeholder: "Nama sesuai dokumen kedua",
      },
      {
        name: "jenis_dokumen",
        label: "Jenis dokumen",
        type: "text",
        placeholder: "Contoh: KTP dan ijazah",
      },
    ],
  },
  {
    code: "tidak-mampu",
    name: "Surat Keterangan Tidak Mampu",
    description: "Keterangan kondisi ekonomi untuk bantuan atau administrasi lain.",
    icon: "UsersRound",
    popular: true,
    fields: [
      {
        name: "pekerjaan",
        label: "Pekerjaan",
        type: "text",
        placeholder: "Contoh: Petani",
      },
      {
        name: "penghasilan_per_bulan",
        label: "Penghasilan per bulan",
        type: "number",
        placeholder: "Contoh: 1000000",
      },
    ],
  },
  {
    code: "usaha",
    name: "Surat Keterangan Usaha",
    description: "Keterangan usaha warga untuk kebutuhan perizinan dan administrasi.",
    icon: "BriefcaseBusiness",
    popular: true,
    fields: [
      {
        name: "nama_usaha",
        label: "Nama usaha",
        type: "text",
        placeholder: "Contoh: Kios Berkah",
      },
      {
        name: "jenis_usaha",
        label: "Jenis usaha",
        type: "text",
        placeholder: "Contoh: Perdagangan sembako",
      },
      {
        name: "alamat_usaha",
        label: "Alamat usaha",
        type: "textarea",
        placeholder: "Alamat lengkap tempat usaha",
      },
    ],
  },
  {
    code: "pengantar-nikah",
    name: "Surat Pengantar Nikah",
    description: "Pengantar administrasi rencana pernikahan warga.",
    icon: "BadgeCheck",
    fields: [
      {
        name: "nama_calon_pasangan",
        label: "Nama calon pasangan",
        type: "text",
        placeholder: "Nama lengkap calon pasangan",
      },
      {
        name: "tanggal_rencana_nikah",
        label: "Tanggal rencana nikah",
        type: "date",
        placeholder: "",
      },
    ],
  },
  {
    code: "pengantar-skck",
    name: "Surat Pengantar SKCK",
    description: "Pengantar pembuatan SKCK untuk berbagai kebutuhan resmi.",
    icon: "ShieldCheck",
    fields: [
      {
        name: "keperluan_skck",
        label: "Keperluan SKCK",
        type: "textarea",
        placeholder: "Contoh: Melamar pekerjaan",
      },
    ],
  },
  {
    code: "pengantar-kehilangan",
    name: "Surat Pengantar Kehilangan",
    description: "Pengantar laporan kehilangan dokumen atau barang penting.",
    icon: "Workflow",
    fields: [
      {
        name: "jenis_dokumen_hilang",
        label: "Jenis dokumen hilang",
        type: "text",
        placeholder: "Contoh: KTP",
      },
      {
        name: "nomor_dokumen",
        label: "Nomor dokumen",
        type: "text",
        placeholder: "Nomor dokumen jika tersedia",
      },
    ],
  },
  {
    code: "ahli-waris",
    name: "Surat Keterangan Ahli Waris",
    description: "Keterangan ahli waris untuk kebutuhan administrasi keluarga.",
    icon: "Landmark",
    fields: [
      {
        name: "nama_pewaris",
        label: "Nama pewaris",
        type: "text",
        placeholder: "Nama lengkap pewaris/almarhum",
      },
      {
        name: "daftar_ahli_waris",
        label: "Daftar ahli waris",
        type: "textarea",
        placeholder: "Tulis nama dan hubungan, satu orang per baris",
      },
    ],
  },
  {
    code: "surat-tanah",
    name: "Surat Keterangan Penguasaan Tanah",
    description: "Keterangan penguasaan tanah beserta batas bidang tanah.",
    icon: "MapPinned",
    fields: [
      {
        name: "jenis",
        label: "Jenis tanah",
        type: "text",
        placeholder: "Contoh: Perkebunan",
      },
      {
        name: "penggunaan",
        label: "Penggunaan tanah",
        type: "text",
        placeholder: "Contoh: Kebun kelapa",
      },
      {
        name: "luas",
        label: "Luas tanah (m2)",
        type: "number",
        placeholder: "Contoh: 1200",
      },
      {
        name: "dusun",
        label: "Lokasi dusun",
        type: "text",
        placeholder: "Contoh: Dusun I",
      },
      {
        name: "batas_utara",
        label: "Batas sebelah utara",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "batas_selatan",
        label: "Batas sebelah selatan",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "batas_barat",
        label: "Batas sebelah barat",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "batas_timur",
        label: "Batas sebelah timur",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "tahun_perolehan",
        label: "Tahun perolehan",
        type: "number",
        placeholder: "Contoh: 2008",
      },
      {
        name: "tanggal_ukur",
        label: "Tanggal pengukuran",
        type: "date",
        placeholder: "",
      },
    ],
  },
  {
    code: "surat-hibah",
    name: "Surat Keterangan Hibah",
    description: "Keterangan hibah tanah dari pihak pertama kepada pihak kedua.",
    icon: "HeartHandshake",
    fields: [
      {
        name: "nama_pihak_kedua",
        label: "Nama pihak kedua",
        type: "text",
        placeholder: "Nama lengkap penerima hibah",
      },
      {
        name: "tempat_lahir_pihak_kedua",
        label: "Tempat lahir pihak kedua",
        type: "text",
        placeholder: "Contoh: Parigi",
      },
      {
        name: "tanggal_lahir_pihak_kedua",
        label: "Tanggal lahir pihak kedua",
        type: "date",
        placeholder: "",
      },
      {
        name: "jenis_kelamin_pihak_kedua",
        label: "Jenis kelamin pihak kedua",
        type: "text",
        placeholder: "Contoh: Laki-laki",
      },
      {
        name: "agama_pihak_kedua",
        label: "Agama pihak kedua",
        type: "text",
        placeholder: "Contoh: Islam",
      },
      {
        name: "pekerjaan_pihak_kedua",
        label: "Pekerjaan pihak kedua",
        type: "text",
        placeholder: "Contoh: Petani",
        isRequired: false,
      },
      {
        name: "alamat_pihak_kedua",
        label: "Alamat pihak kedua",
        type: "textarea",
        placeholder: "Alamat lengkap penerima hibah",
      },
      {
        name: "jenis_tanah",
        label: "Jenis tanah",
        type: "text",
        placeholder: "Contoh: Perkebunan",
      },
      {
        name: "dusun_tanah",
        label: "Lokasi dusun tanah",
        type: "text",
        placeholder: "Contoh: Dusun I",
      },
      {
        name: "panjang_tanah",
        label: "Panjang tanah",
        type: "number",
        placeholder: "Contoh: 40",
      },
      {
        name: "lebar_tanah",
        label: "Lebar tanah",
        type: "number",
        placeholder: "Contoh: 30",
      },
      {
        name: "luas_tanah",
        label: "Luas tanah",
        type: "number",
        placeholder: "Contoh: 1200",
      },
      {
        name: "batas_utara",
        label: "Batas sebelah utara",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "batas_selatan",
        label: "Batas sebelah selatan",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "batas_barat",
        label: "Batas sebelah barat",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "batas_timur",
        label: "Batas sebelah timur",
        type: "text",
        placeholder: "Nama pemilik atau batas alam",
      },
      {
        name: "saksi_1",
        label: "Nama saksi 1",
        type: "text",
        placeholder: "Nama lengkap saksi",
      },
      {
        name: "saksi_2",
        label: "Nama saksi 2",
        type: "text",
        placeholder: "Nama lengkap saksi",
      },
      {
        name: "saksi_3",
        label: "Nama saksi 3",
        type: "text",
        placeholder: "Nama lengkap saksi",
        isRequired: false,
      },
      {
        name: "saksi_4",
        label: "Nama saksi 4",
        type: "text",
        placeholder: "Nama lengkap saksi",
        isRequired: false,
      },
    ],
  },
];

export function getLetterType(code: string | null | undefined) {
  return letterTypes.find((letterType) => letterType.code === code);
}

export const popularLetterTypes = letterTypes.filter((letterType) => letterType.popular);
