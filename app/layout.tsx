import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Profil Desa Avolua",
  description: "Website resmi profil Desa Avolua, Kecamatan Parigi Utara, Kabupaten Parigi Moutong, Sulawesi Tengah. Menampilkan informasi desa, statistik kependudukan, peta interaktif, dan potensi lokal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={cn("h-full", "antialiased", "font-sans")}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
