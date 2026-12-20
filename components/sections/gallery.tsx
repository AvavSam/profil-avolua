"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { galleryItems, type GalleryItem } from "@/data/gallery";

const autoSlideDelay = 4500;

function getLoopedIndex(index: number, length: number) {
  return (index + length) % length;
}

function GallerySlide({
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
      className="group relative block w-full overflow-hidden rounded-2xl aspect-[16/10] cursor-pointer bg-gray-100 text-left shadow-xl shadow-gray-900/10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 md:aspect-[21/9]"
    >
      {item.image ? (
        <Image
          src={item.image}
          alt={item.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 1120px"
        />
      ) : (
        <>
          <div
            className={cn(
              "absolute inset-0 bg-linear-to-br transition-transform duration-700 group-hover:scale-105",
              item.gradient
            )}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div
              className={cn(
                "p-5 rounded-full backdrop-blur-sm border border-white/20 transition-transform duration-300 group-hover:scale-110",
                item.iconBg
              )}
            >
              <Camera className="w-10 h-10 text-white" />
            </div>
            <span className="text-sm md:text-base font-medium text-white/90">
              Foto Segera Hadir
            </span>
          </div>
        </>
      )}

      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
          Galeri Desa
        </p>
        <h3 className="mt-2 text-2xl font-bold text-white md:text-4xl">
          {item.title}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85 md:text-base">
          {item.description}
        </p>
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
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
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

export function Gallery({ items = galleryItems }: { items?: GalleryItem[] }) {
  const displayItems = items.length > 0 ? items : galleryItems;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const handleClose = () => setSelectedIndex(null);
  const goToPrevious = () =>
    setActiveIndex((currentIndex) =>
      getLoopedIndex(currentIndex - 1, displayItems.length)
    );
  const goToNext = () =>
    setActiveIndex((currentIndex) =>
      getLoopedIndex(currentIndex + 1, displayItems.length)
    );

  const isAutoSlidePaused = isPaused || selectedIndex !== null;

  useEffect(() => {
    if (isAutoSlidePaused || displayItems.length <= 1) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((currentIndex) =>
        getLoopedIndex(currentIndex + 1, displayItems.length)
      );
    }, autoSlideDelay);

    return () => window.clearInterval(intervalId);
  }, [displayItems.length, isAutoSlidePaused]);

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

        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-700 ease-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {displayItems.map((item, index) => (
                <div key={item.id} className="min-w-full px-0.5">
                  <GallerySlide
                    item={item}
                    onClick={() => setSelectedIndex(index)}
                  />
                </div>
              ))}
            </div>
          </div>

          {displayItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={goToPrevious}
                className="absolute left-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-gray-900 shadow-lg shadow-black/15 backdrop-blur transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 md:left-5 md:size-12"
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={goToNext}
                className="absolute right-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-gray-900 shadow-lg shadow-black/15 backdrop-blur transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 md:right-5 md:size-12"
                aria-label="Foto berikutnya"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}

          <div className="mt-6 flex items-center justify-center gap-2">
            {displayItems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={cn(
                  "h-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                  activeIndex === index
                    ? "w-8 bg-gray-900"
                    : "w-2.5 bg-gray-300 hover:bg-gray-400"
                )}
                aria-label={`Tampilkan ${item.title}`}
                aria-current={activeIndex === index ? "true" : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      {selectedIndex !== null && (
        <LightboxModal
          item={displayItems[selectedIndex]}
          onClose={handleClose}
        />
      )}
    </section>
  );
}
