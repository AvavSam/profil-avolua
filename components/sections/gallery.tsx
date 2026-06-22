"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { galleryItems, type GalleryItem } from "@/data/gallery";

function GalleryCard({
  item,
  onClick,
}: {
  item: GalleryItem;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative aspect-4/3 rounded-2xl overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
    >
      {item.image ? (
        <Image
          src={item.image}
          alt={item.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      ) : (
        <>
          <div
            className={cn(
              "absolute inset-0 bg-linear-to-br transition-transform duration-300 group-hover:scale-105",
              item.gradient
            )}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div
              className={cn(
                "p-4 rounded-full backdrop-blur-sm border border-white/20 transition-transform duration-300 group-hover:scale-110",
                item.iconBg
              )}
            >
              <Camera className="w-8 h-8 text-white" />
            </div>
            <span className="text-sm font-medium text-white/90">
              Foto Segera Hadir
            </span>
          </div>
        </>
      )}

      <div className="absolute inset-x-0 bottom-0 p-4 bg-linear-to-t from-black/60 to-transparent">
        <h3 className="text-white font-semibold text-lg">{item.title}</h3>
        {item.image && (
          <p className="text-white/80 text-sm mt-1">{item.description}</p>
        )}
      </div>
    </button>
  );
}

function LightboxModal({
  item,
  onClose,
}: {
  item: GalleryItem;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div
        className="relative w-full max-w-3xl aspect-video rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={item.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        ) : (
          <>
            <div
              className={cn(
                "absolute inset-0 bg-linear-to-br",
                item.gradient
              )}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div
                className={cn(
                  "p-6 rounded-full backdrop-blur-sm border border-white/20",
                  item.iconBg
                )}
              >
                <Camera className="w-12 h-12 text-white" />
              </div>
              <span className="text-lg font-medium text-white/90">
                Foto Segera Hadir
              </span>
            </div>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 p-6 bg-linear-to-t from-black/60 to-transparent">
          <h3 className="text-white font-semibold text-2xl">{item.title}</h3>
          <p className="text-white/80 text-base mt-1">{item.description}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
          aria-label="Tutup"
        >
          <X className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}

export function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleClose = () => setSelectedIndex(null);

  return (
    <section id="galeri" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Galeri
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Dokumentasi visual keindahan alam, kegiatan masyarakat, dan potensi
            Desa Avolua.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onClick={() => setSelectedIndex(item.id - 1)}
            />
          ))}
        </div>
      </div>

      {selectedIndex !== null && (
        <LightboxModal
          item={galleryItems[selectedIndex]}
          onClose={handleClose}
        />
      )}
    </section>
  );
}
