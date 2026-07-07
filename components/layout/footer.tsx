import { profile } from "@/data/profile";
import { navigation } from "@/data/navigation";
import Image from "next/image";

function navigationHref(href: string) {
  return href.startsWith("#") ? `/${href}` : href;
}

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {/* Village info */}
          <div>
            <span className="relative block h-20 w-20">
              <Image
                src="/lambang-parimo.png"
                alt="Lambang Kabupaten Parigi Moutong"
                fill
                sizes="80px"
                className="object-contain"
              />
            </span>
            <br />
            <h3 className="text-lg font-semibold text-white">{profile.nama}</h3>
            <p className="mt-3 text-sm leading-relaxed">{profile.alamat}</p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-lg font-semibold text-white">Tautan Cepat</h3>
            <ul className="mt-3 space-y-2">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a href={navigationHref(item.href)} className="text-sm hover:text-emerald-400 transition-colors">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact / admin info */}
          <div>
            <h3 className="text-lg font-semibold text-white">Informasi</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                Kecamatan {profile.administrasi.kecamatan}, {profile.administrasi.kabupaten}
              </li>
              <li>Provinsi {profile.administrasi.provinsi}</li>
              <li>Kode Pos {profile.administrasi.kodePos}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-800 pt-6 text-center text-xs text-gray-500">
          &copy; {year} {profile.nama}. Hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}
