import {
  letterTypes,
  type AdditionalField,
  type AdditionalFieldType,
  type LetterType,
  type LetterTypeCode,
} from "@/data/letter-types";
import type { PublicAdditionalField, PublicLetterType } from "@/lib/public-api";

const supportedFieldTypes = new Set<AdditionalFieldType>([
  "text",
  "date",
  "number",
  "textarea",
  "select",
]);

function normalizeFieldType(type: string | undefined): AdditionalFieldType {
  return supportedFieldTypes.has(type as AdditionalFieldType)
    ? (type as AdditionalFieldType)
    : "text";
}

function mapPublicFields(
  fieldTambahan: PublicLetterType["field_tambahan"]
): AdditionalField[] {
  const fields = fieldTambahan?.field_wajib ?? [];

  return fields
    .filter((field): field is PublicAdditionalField => Boolean(field.name && field.label))
    .map((field) => ({
      name: field.name ?? "",
      label: field.label ?? "",
      type: normalizeFieldType(field.type),
      placeholder: field.placeholder ?? "",
      isRequired: field.is_required ?? true,
      options: field.options ?? [],
    }));
}

export function mergePublicLetterTypes(publicTypes: PublicLetterType[]) {
  if (publicTypes.length === 0) {
    return letterTypes;
  }

  const localByCode = new Map(letterTypes.map((item) => [item.code, item]));

  return publicTypes.map((item): LetterType => {
    const local = localByCode.get(item.kode_surat as LetterTypeCode);
    const publicFields = mapPublicFields(item.field_tambahan);

    if (local) {
      return {
        ...local,
        name: item.nama_surat,
        fields: publicFields.length > 0 ? publicFields : local.fields,
      };
    }

    return {
      code: item.kode_surat as LetterTypeCode,
      name: item.nama_surat,
      description: "Layanan surat aktif dari kantor Desa Avolua.",
      icon: "FileQuestion",
      fields: publicFields,
    };
  });
}
