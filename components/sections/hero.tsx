"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { profile } from "@/data/profile";
import { statistics } from "@/data/statistics";
import { heroConfig } from "@/data/gallery";

function useCountUp(target: number, duration: number = 2000) {
  const [count, setCount] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);

      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    const animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [target, duration]);

  return count;
}

function StatCard({
  label,
  value,
  suffix = "",
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  const count = useCountUp(value, 2000);

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center hover:bg-white/20 transition-colors">
      <div className="text-3xl md:text-4xl font-bold text-white mb-2">
        {count.toLocaleString("id-ID")}
        {suffix}
      </div>
      <div className="text-sm text-blue-100">{label}</div>
    </div>
  );
}

export function Hero() {
  const scrollToProfil = () => {
    const profilSection = document.getElementById("profil");
    profilSection?.scrollIntoView({ behavior: "smooth" });
  };

  const description =
    profile.sejarah.length > 200
      ? profile.sejarah.slice(0, 200) + "..."
      : profile.sejarah;

  const stats = [
    {
      label: "Total Penduduk",
      value: statistics.totalPenduduk,
    },
    {
      label: "Jumlah KK",
      value: statistics.jumlahKK,
    },
    {
      label: "Jumlah Dusun",
      value: profile.administrasi.jumlahDusun,
    },
    {
      label: "Luas Wilayah",
      value: 12,
      suffix: ",5 km²",
    },
  ];

  return (
    <section
      id="beranda"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {heroConfig.backgroundImage ? (
        <Image
          src={heroConfig.backgroundImage}
          alt="Pemandangan Desa Avolua"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
      ) : (
        <>
          <div className="absolute inset-0 bg-linear-to-br from-blue-900 via-blue-800 to-emerald-800" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.3)_0%,transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.3)_0%,transparent_50%)]" />

          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-emerald-400 rounded-full blur-3xl" />
            <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-blue-400 rounded-full blur-3xl" />
          </div>
        </>
      )}

      {heroConfig.backgroundImage && (
        <div
          className="absolute inset-0 bg-black"
          style={{ opacity: heroConfig.overlayOpacity }}
        />
      )}

      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4 tracking-tight">
            {profile.nama}
          </h1>

          <p className="text-lg md:text-xl text-blue-200 mb-6">
            Kecamatan Parigi Utara, Kabupaten Parigi Moutong, Sulawesi Tengah
          </p>

          <p className="text-base md:text-lg text-blue-100/80 max-w-2xl mx-auto mb-8 leading-relaxed">
            {description}
          </p>

          <button
            onClick={scrollToProfil}
            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-8 py-4 rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/25"
          >
            Jelajahi Desa
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              suffix={stat.suffix}
            />
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-linear-to-t from-white/10 to-transparent" />
    </section>
  );
}
