import { rm } from "node:fs/promises";

const outDir = new URL("../out/", import.meta.url);

function isEnabled(feature) {
  return (
    process.env[`NEXT_PUBLIC_AVOLUA_FEATURE_${feature}`] === "true" ||
    process.env[`NEXT_PUBLIC_FEATURE_${feature}`] === "true"
  );
}

const routeGroups = [
  {
    enabled: isEnabled("NEWS"),
    paths: ["berita.html", "berita.txt", "berita", "pengumuman.html", "pengumuman.txt", "pengumuman"],
  },
  {
    enabled: isEnabled("PERDES"),
    paths: ["peraturan-desa.html", "peraturan-desa.txt", "peraturan-desa"],
  },
  {
    enabled: isEnabled("SURAT"),
    paths: ["surat.html", "surat.txt", "surat"],
  },
];

for (const group of routeGroups) {
  if (group.enabled) {
    continue;
  }

  await Promise.all(
    group.paths.map((path) => rm(new URL(path, outDir), { recursive: true, force: true })),
  );
}
