import {
  letterTypes,
  type LetterType,
  type LetterTypeCode,
} from "@/data/letter-types";
import type { PublicLetterType } from "@/lib/public-api";

export function mergePublicLetterTypes(publicTypes: PublicLetterType[]) {
  if (publicTypes.length === 0) {
    return letterTypes;
  }

  const localByCode = new Map(letterTypes.map((item) => [item.code, item]));

  return publicTypes.map((item): LetterType => {
    const local = localByCode.get(item.kode_surat as LetterTypeCode);

    if (local) {
      return {
        ...local,
        name: item.nama_surat,
      };
    }

    return {
      code: item.kode_surat as LetterTypeCode,
      name: item.nama_surat,
      description: "Layanan surat aktif dari kantor Desa Avolua.",
      icon: "FileQuestion",
      fields: [],
    };
  });
}
