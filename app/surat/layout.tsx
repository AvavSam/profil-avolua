import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { siteConfig } from "@/lib/site-config";

export default function SuratLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (!siteConfig.features.surat) {
    notFound();
  }

  return (
    <>
      <Navbar solidAtTop />
      <main className="flex-1 bg-gray-50 pt-16">{children}</main>
      <Footer />
    </>
  );
}
