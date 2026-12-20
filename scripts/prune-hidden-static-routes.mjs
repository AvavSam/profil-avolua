import { rm } from "node:fs/promises";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const outDir = new URL("../out/", import.meta.url);

function isEnabled(feature) {
  const value =
    process.env[`NEXT_PUBLIC_AVOLUA_FEATURE_${feature}`] ??
    process.env[`NEXT_PUBLIC_FEATURE_${feature}`];

  return value === "true" || value === "1";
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
