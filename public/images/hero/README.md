# Hero Images

Tempatkan gambar background hero di sini.

## Spesifikasi

- **Ukuran**: minimal 1920x1080px (aspect ratio 16:9)
- **Format**: `.jpg` atau `.webp`
- **Ukuran file**: maksimal 500KB (kompres jika perlu)
- **Tips**: Gunakan gambar pemandangan desa, pantai, atau lanskap Avolua

## Cara Menggunakan

1. Simpan gambar di folder ini, contoh: `hero-bg.jpg`
2. Edit `data/gallery.ts`, ubah `heroConfig.backgroundImage`:
   ```ts
   export const heroConfig = {
     backgroundImage: "/images/hero/hero-bg.jpg",
     overlayOpacity: 0.6, // atur gelap/terang overlay (0-1)
   };
   ```
