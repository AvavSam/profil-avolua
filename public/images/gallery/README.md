# Gallery Images

Tempatkan gambar-gambar galeri desa di sini.

## Spesifikasi

- **Ukuran**: minimal 800x600px (aspect ratio 4:3)
- **Format**: `.jpg` atau `.webp`
- **Ukuran file**: maksimal 300KB per gambar
- **Nama file**: gunakan format kebab-case, contoh: `pantai-avolua.jpg`

## Daftar Gambar yang Dibutuhkan

| File | Kategori |
|------|----------|
| `pantai-avolua.jpg` | Pantai Avolua |
| `kegiatan-masyarakat.jpg` | Kegiatan Masyarakat |
| `fasilitas-desa.jpg` | Fasilitas Desa |
| `panorama-desa.jpg` | Panorama Desa |
| `aktivitas-nelayan.jpg` | Aktivitas Nelayan |
| `tradisi-lokal.jpg` | Tradisi Lokal |

## Cara Menggunakan

1. Simpan gambar di folder ini
2. Edit `data/gallery.ts`, ubah field `image` pada item yang sesuai:
   ```ts
   {
     id: 1,
     title: "Pantai Avolua",
     image: "/images/gallery/pantai-avolua.jpg", // tambahkan path
     // ...
   }
   ```
3. Build ulang: `npm run build`

## Tips Kompresi

Gunakan tools berikut untuk kompres gambar:
- [Squoosh](https://squoosh.app/) — online, gratis
- `npx sharp-cli` — CLI untuk batch processing
- TinyPNG — kompresi otomatis
