import { MapPin, Clock, Phone, ExternalLink } from "lucide-react";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

const contactInfo = [
  {
    icon: MapPin,
    label: "Alamat",
    value: profile.alamat,
    type: "text" as const,
  },
  {
    icon: Clock,
    label: "Jam Operasional",
    value: "Senin – Jumat, 08:00 – 16:00 WITA",
    type: "text" as const,
  },
  {
    icon: Phone,
    label: "Telepon",
    value: "Belum tersedia",
    type: "text" as const,
  },
  {
    icon: ExternalLink,
    label: "Lokasi",
    value: "Buka di Google Maps",
    type: "link" as const,
    href: "https://maps.google.com/?q=Parigi+Utara+Parigi+Moutong+Sulawesi+Tengah",
  },
];

function InfoItem({
  item,
}: {
  item: (typeof contactInfo)[number];
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="p-3 rounded-xl bg-blue-50 text-blue-600 shrink-0">
        <item.icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-500">{item.label}</p>
        {item.type === "link" ? (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-900 font-medium hover:text-blue-600 transition-colors inline-flex items-center gap-1.5"
          >
            {item.value}
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <p className="text-gray-900 font-medium">{item.value}</p>
        )}
      </div>
    </div>
  );
}

function MapPlaceholder() {
  return (
    <div className="relative h-full min-h-[300px] lg:min-h-0 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-100 to-emerald-100 border border-gray-200">
      {/* <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <div className="p-4 rounded-full bg-blue-100 text-blue-600">
          <MapPin className="w-8 h-8" />
        </div>
        <span className="text-sm font-medium text-gray-600">
          Peta akan segera tersedia
        </span>
        <a
          href="https://maps.google.com/?q=Parigi+Utara+Parigi+Moutong+Sulawesi+Tengah"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          Buka di Google Maps
          <ExternalLink className="w-4 h-4" />
        </a>
      </div> */}
      <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d38690.2836671696!2d120.02983990545935!3d-0.6694075438445134!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2d8bda3dea5ec4f5%3A0xa37825234bbfb81f!2sAvolua%2C%20Kec.%20Parigi%20Utara%2C%20Kabupaten%20Parigi%20Moutong%2C%20Sulawesi%20Tengah!5e1!3m2!1sid!2sid!4v1781824427749!5m2!1sid!2sid" width="600" height="450" loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
    </div>
  );
}

export function Contact() {
  return (
    <section id="kontak" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Kontak
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Hubungi Kantor {profile.nama} untuk informasi lebih lanjut atau
            kunjungi langsung lokasi kami.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              Informasi Kontak
            </h3>
            <div className="space-y-6">
              {contactInfo.map((item) => (
                <InfoItem key={item.label} item={item} />
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <MapPlaceholder />
          </div>
        </div>
      </div>
    </section>
  );
}
