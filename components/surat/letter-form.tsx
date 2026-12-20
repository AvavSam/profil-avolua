"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Mars,
  Send,
  Upload,
  Venus,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { StepIndicator } from "@/components/surat/step-indicator";
import {
  letterIcons,
  letterTypes as fallbackLetterTypes,
  type AdditionalField,
  type LetterType,
} from "@/data/letter-types";
import {
  submitLetterRequest,
  type LetterSubmissionResponse,
} from "@/lib/surat-api";
import { cn } from "@/lib/utils";

const letterFormSchema = z.object({
  jenis_surat: z.string().min(1, "Pilih jenis surat terlebih dahulu."),
  nama_pemohon: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap maksimal 100 karakter."),
  nik: z.string().regex(/^\d{16}$/, "NIK harus tepat 16 digit angka."),
  data_tambahan: z.record(z.string(), z.string()),
  pernyataan: z.boolean().refine((value) => value, {
    message: "Centang pernyataan kebenaran data sebelum mengirim.",
  }),
});

type LetterFormValues = z.infer<typeof letterFormSchema>;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return <p className="mt-1.5 text-sm text-red-600">{message}</p>;
}

function inputClass(error?: boolean) {
  return cn(
    "min-h-11 w-full rounded-lg border px-3 text-sm outline-none transition focus:ring-4",
    error
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-gray-300 focus:border-emerald-500 focus:ring-emerald-100"
  );
}

function normalizeAdditionalValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function findLetterType(
  letterTypes: LetterType[],
  code: string | null | undefined
) {
  return letterTypes.find((letterType) => letterType.code === code);
}

type NikahField = {
  name: string;
  label: string;
  type?: "text" | "date" | "textarea";
  placeholder?: string;
};

type NikahApplicantRole = "calon_istri" | "calon_suami";

type NikahFileField = {
  name: string;
  label: string;
};

const nikahStepLabels = [
  "Jenis Surat",
  "Pemohon",
  "Calon Istri",
  "Calon Suami",
  "Orang Tua",
  "Akad & Lampiran",
  "Konfirmasi",
];

const nikahApplicantOptions: Array<{
  value: NikahApplicantRole;
  label: string;
  description: string;
  icon: typeof Venus;
}> = [
  {
    value: "calon_istri",
    label: "Calon Istri",
    description: "Data calon istri dipakai sebagai identitas pemohon.",
    icon: Venus,
  },
  {
    value: "calon_suami",
    label: "Calon Suami",
    description: "Data calon suami dipakai sebagai identitas pemohon.",
    icon: Mars,
  },
];

const calonIstriFields: NikahField[] = [
  { name: "calon_istri_nama", label: "Nama lengkap calon istri", placeholder: "Nama lengkap dan alias" },
  { name: "calon_istri_binti", label: "Binti", placeholder: "Nama ayah calon istri" },
  { name: "calon_istri_nik", label: "NIK calon istri", placeholder: "16 digit NIK" },
  { name: "calon_istri_tempat_lahir", label: "Tempat lahir" },
  { name: "calon_istri_tanggal_lahir", label: "Tanggal lahir", type: "date" },
  { name: "calon_istri_kewarganegaraan", label: "Kewarganegaraan" },
  { name: "calon_istri_agama", label: "Agama" },
  { name: "calon_istri_pekerjaan", label: "Pekerjaan" },
  { name: "calon_istri_alamat", label: "Alamat", type: "textarea" },
  { name: "calon_istri_status_perkawinan", label: "Status perkawinan", placeholder: "Contoh: Belum Kawin" },
];

const calonSuamiFields: NikahField[] = [
  { name: "calon_suami_nama", label: "Nama lengkap calon suami", placeholder: "Nama lengkap dan alias" },
  { name: "calon_suami_bin", label: "Bin", placeholder: "Nama ayah calon suami" },
  { name: "calon_suami_nik", label: "NIK calon suami", placeholder: "16 digit NIK" },
  { name: "calon_suami_tempat_lahir", label: "Tempat lahir" },
  { name: "calon_suami_tanggal_lahir", label: "Tanggal lahir", type: "date" },
  { name: "calon_suami_kewarganegaraan", label: "Kewarganegaraan" },
  { name: "calon_suami_agama", label: "Agama" },
  { name: "calon_suami_pekerjaan", label: "Pekerjaan" },
  { name: "calon_suami_alamat", label: "Alamat", type: "textarea" },
  { name: "calon_suami_status_perkawinan", label: "Status perkawinan", placeholder: "Contoh: Belum Kawin" },
];

const ayahSuamiFields: NikahField[] = [
  { name: "ayah_suami_nama", label: "Nama ayah calon suami" },
  { name: "ayah_suami_bin", label: "Bin ayah calon suami" },
  { name: "ayah_suami_nik", label: "NIK ayah calon suami", placeholder: "16 digit NIK" },
  { name: "ayah_suami_tempat_lahir", label: "Tempat lahir ayah" },
  { name: "ayah_suami_tanggal_lahir", label: "Tanggal lahir ayah", type: "date" },
  { name: "ayah_suami_kewarganegaraan", label: "Kewarganegaraan ayah" },
  { name: "ayah_suami_agama", label: "Agama ayah" },
  { name: "ayah_suami_pekerjaan", label: "Pekerjaan ayah" },
  { name: "ayah_suami_alamat", label: "Alamat ayah", type: "textarea" },
];

const ibuSuamiFields: NikahField[] = [
  { name: "ibu_suami_nama", label: "Nama ibu calon suami" },
  { name: "ibu_suami_binti", label: "Binti ibu calon suami" },
  { name: "ibu_suami_nik", label: "NIK ibu calon suami", placeholder: "16 digit NIK" },
  { name: "ibu_suami_tempat_lahir", label: "Tempat lahir ibu" },
  { name: "ibu_suami_tanggal_lahir", label: "Tanggal lahir ibu", type: "date" },
  { name: "ibu_suami_kewarganegaraan", label: "Kewarganegaraan ibu" },
  { name: "ibu_suami_agama", label: "Agama ibu" },
  { name: "ibu_suami_pekerjaan", label: "Pekerjaan ibu" },
  { name: "ibu_suami_alamat", label: "Alamat ibu", type: "textarea" },
];

const ayahIstriFields: NikahField[] = [
  { name: "ayah_istri_nama", label: "Nama ayah calon istri" },
  { name: "ayah_istri_bin", label: "Bin ayah calon istri" },
  { name: "ayah_istri_nik", label: "NIK ayah calon istri", placeholder: "16 digit NIK" },
  { name: "ayah_istri_tempat_lahir", label: "Tempat lahir ayah" },
  { name: "ayah_istri_tanggal_lahir", label: "Tanggal lahir ayah", type: "date" },
  { name: "ayah_istri_kewarganegaraan", label: "Kewarganegaraan ayah" },
  { name: "ayah_istri_agama", label: "Agama ayah" },
  { name: "ayah_istri_pekerjaan", label: "Pekerjaan ayah" },
  { name: "ayah_istri_alamat", label: "Alamat ayah", type: "textarea" },
];

const ibuIstriFields: NikahField[] = [
  { name: "ibu_istri_nama", label: "Nama ibu calon istri" },
  { name: "ibu_istri_binti", label: "Binti ibu calon istri" },
  { name: "ibu_istri_nik", label: "NIK ibu calon istri", placeholder: "16 digit NIK" },
  { name: "ibu_istri_tempat_lahir", label: "Tempat lahir ibu" },
  { name: "ibu_istri_tanggal_lahir", label: "Tanggal lahir ibu", type: "date" },
  { name: "ibu_istri_kewarganegaraan", label: "Kewarganegaraan ibu" },
  { name: "ibu_istri_agama", label: "Agama ibu" },
  { name: "ibu_istri_pekerjaan", label: "Pekerjaan ibu" },
  { name: "ibu_istri_alamat", label: "Alamat ibu", type: "textarea" },
];

const akadFields: NikahField[] = [
  { name: "hari_akad", label: "Hari akad", placeholder: "Contoh: Jumat" },
  { name: "tanggal_akad", label: "Tanggal akad", type: "date" },
  { name: "jam_akad", label: "Jam akad", placeholder: "Contoh: 09.00 WITA" },
  { name: "tempat_akad", label: "Tempat akad", type: "textarea" },
  { name: "kecamatan_kua", label: "Kecamatan KUA tujuan" },
  { name: "alamat_kua", label: "Alamat KUA tujuan" },
];

const nikahFileFields: NikahFileField[] = [
  { name: "ktp_istri", label: "KTP calon istri" },
  { name: "kk_istri", label: "KK calon istri" },
  { name: "foto_istri", label: "Pas foto 2x3 calon istri" },
  { name: "akta_istri", label: "Akta lahir calon istri" },
  { name: "ktp_suami", label: "KTP calon suami" },
  { name: "kk_suami", label: "KK calon suami" },
  { name: "foto_suami", label: "Pas foto 2x3 calon suami" },
  { name: "akta_suami", label: "Akta lahir calon suami" },
];

const MAX_NIKAH_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_NIKAH_FILE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "application/pdf",
]);
const ALLOWED_NIKAH_FILE_EXTENSIONS = /\.(jpe?g|png|pdf)$/i;

function getNikahFileError(label: string, file: File | null): string | null {
  if (!file) {
    return `${label} wajib diunggah.`;
  }

  const normalizedMime = file.type.trim().toLowerCase();
  const hasAllowedExtension = ALLOWED_NIKAH_FILE_EXTENSIONS.test(file.name);
  const hasAllowedMime = normalizedMime
    ? ALLOWED_NIKAH_FILE_MIME_TYPES.has(normalizedMime)
    : hasAllowedExtension;

  if (!hasAllowedExtension || !hasAllowedMime) {
    return `${label} harus berformat JPG, JPEG, PNG, atau PDF.`;
  }

  if (file.size > MAX_NIKAH_FILE_SIZE_BYTES) {
    return `${label} maksimal 5 MB.`;
  }

  return null;
}

const defaultNikahData: Record<string, string> = {
  pemohon_nikah: "calon_istri",
  calon_istri_kewarganegaraan: "INDONESIA",
  calon_suami_kewarganegaraan: "INDONESIA",
  ayah_suami_kewarganegaraan: "INDONESIA",
  ibu_suami_kewarganegaraan: "INDONESIA",
  ayah_istri_kewarganegaraan: "INDONESIA",
  ibu_istri_kewarganegaraan: "INDONESIA",
  kecamatan_kua: "Parigi Utara",
  alamat_kua: "Toboli Barat",
};

function drawRoundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function fitCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  fontWeight: number,
  maxFontSize: number,
  minFontSize: number,
  maxWidth: number
) {
  const fontFamily = '"Segoe UI", "Noto Sans", Arial, sans-serif';

  for (let fontSize = maxFontSize; fontSize >= minFontSize; fontSize -= 4) {
    const font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    context.font = font;

    if (context.measureText(text).width <= maxWidth) {
      return font;
    }
  }

  return `${fontWeight} ${minFontSize}px ${fontFamily}`;
}

function createSubmissionNumberImage(nomorPengajuan: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 720;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Gambar nomor pengajuan belum dapat dibuat.");
  }

  const bodyFont = '"Segoe UI", "Noto Sans", Arial, sans-serif';

  context.fillStyle = "#f6fbf7";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#d1fae5";
  context.beginPath();
  context.arc(1010, 116, 180, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#fef3c7";
  context.beginPath();
  context.arc(124, 620, 150, 0, Math.PI * 2);
  context.fill();

  drawRoundedRect(context, 130, 90, 940, 540, 36);
  context.fillStyle = "#ffffff";
  context.shadowColor = "rgba(15, 23, 42, 0.13)";
  context.shadowBlur = 30;
  context.shadowOffsetY = 18;
  context.fill();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetY = 0;

  drawRoundedRect(context, 182, 142, 184, 46, 23);
  context.fillStyle = "#ecfdf5";
  context.fill();

  context.fillStyle = "#047857";
  context.font = `700 24px ${bodyFont}`;
  context.fillText("DESA AVOLUA", 212, 174);

  context.fillStyle = "#111827";
  context.font = `800 50px ${bodyFont}`;
  context.fillText("Nomor Pengajuan Surat", 182, 258);

  context.fillStyle = "#4b5563";
  context.font = `400 28px ${bodyFont}`;
  context.fillText("Simpan nomor ini untuk melacak status pengajuan.", 182, 306);

  drawRoundedRect(context, 182, 360, 836, 132, 24);
  context.fillStyle = "#064e3b";
  context.fill();

  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = fitCanvasText(context, nomorPengajuan, 800, 66, 42, 760);
  context.fillText(nomorPengajuan, 600, 426);

  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  context.fillStyle = "#6b7280";
  context.font = `500 24px ${bodyFont}`;
  context.fillText("Layanan Surat Online Desa Avolua", 182, 562);

  context.fillStyle = "#047857";
  context.font = `700 24px ${bodyFont}`;
  context.fillText("avolua.desa", 775, 562);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Gambar nomor pengajuan belum dapat diunduh."));
      }
    }, "image/png");
  });
}

async function downloadSubmissionNumberImage(nomorPengajuan: string) {
  const blob = await createSubmissionNumberImage(nomorPengajuan);
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeNomorPengajuan = nomorPengajuan.replace(/[^a-z0-9-]/gi, "-");

  link.href = downloadUrl;
  link.download = `nomor-pengajuan-${safeNomorPengajuan}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(downloadUrl);
}

export function LetterForm({
  letterTypes = fallbackLetterTypes,
}: {
  letterTypes?: LetterType[];
}) {
  const searchParams = useSearchParams();
  const initialLetterType = findLetterType(letterTypes, searchParams.get("jenis"));
  const [step, setStep] = useState(initialLetterType ? 2 : 1);
  const [submitError, setSubmitError] = useState("");
  const [isNikahSubmitting, setIsNikahSubmitting] = useState(false);
  const [imageDownloadError, setImageDownloadError] = useState("");
  const [isImageDownloading, setIsImageDownloading] = useState(false);
  const [submission, setSubmission] = useState<LetterSubmissionResponse | null>(null);
  const [nikahData, setNikahData] = useState<Record<string, string>>(defaultNikahData);
  const [nikahFiles, setNikahFiles] = useState<Record<string, File | null>>({});
  const [nikahErrors, setNikahErrors] = useState<Record<string, string>>({});

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    trigger,
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LetterFormValues>({
    resolver: zodResolver(letterFormSchema),
    defaultValues: {
      jenis_surat: initialLetterType?.code ?? "",
      nama_pemohon: "",
      nik: "",
      data_tambahan: {},
      pernyataan: false,
    },
  });

  const selectedLetterCode = useWatch({ control, name: "jenis_surat" });
  const selectedLetterType = useMemo(
    () => findLetterType(letterTypes, selectedLetterCode),
    [letterTypes, selectedLetterCode]
  );
  const isNikahForm = selectedLetterType?.code === "pengantar-nikah";
  const lastStep = isNikahForm ? nikahStepLabels.length : 3;
  const selectedNikahApplicant: NikahApplicantRole =
    nikahData.pemohon_nikah === "calon_suami" ? "calon_suami" : "calon_istri";
  const nikahParentFields =
    selectedNikahApplicant === "calon_suami"
      ? { ayah: ayahSuamiFields, ibu: ibuSuamiFields }
      : { ayah: ayahIstriFields, ibu: ibuIstriFields };
  const selectedNikahApplicantName =
    selectedNikahApplicant === "calon_suami"
      ? normalizeAdditionalValue(nikahData.calon_suami_nama)
      : normalizeAdditionalValue(nikahData.calon_istri_nama);
  const selectedNikahApplicantNik =
    selectedNikahApplicant === "calon_suami"
      ? normalizeAdditionalValue(nikahData.calon_suami_nik)
      : normalizeAdditionalValue(nikahData.calon_istri_nik);
  const selectedNikahApplicantLabel =
    selectedNikahApplicant === "calon_suami" ? "Calon Suami" : "Calon Istri";

  const updateNikahValue = (name: string, value: string) => {
    setNikahData((current) => ({ ...current, [name]: value }));
    setNikahErrors((current) => {
      if (!current[name]) return current;

      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const updateNikahFile = (name: string, file: File | null) => {
    const fieldLabel =
      nikahFileFields.find((field) => field.name === name)?.label ?? "Lampiran";
    const fileError = file ? getNikahFileError(fieldLabel, file) : null;

    setNikahFiles((current) => ({ ...current, [name]: file }));
    setNikahErrors((current) => {
      if (fileError) {
        return { ...current, [name]: fileError };
      }

      if (!current[name]) return current;

      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const validateNikahFields = (fields: NikahField[]) => {
    const nextErrors: Record<string, string> = {};

    fields.forEach((field) => {
      const value = normalizeAdditionalValue(nikahData[field.name]);

      if (!value) {
        nextErrors[field.name] = `${field.label} wajib diisi.`;
        return;
      }

      if (field.name.endsWith("_nik") && !/^\d{16}$/.test(value)) {
        nextErrors[field.name] = `${field.label} harus 16 digit angka.`;
      }
    });

    setNikahErrors((current) => ({ ...current, ...nextErrors }));

    return Object.keys(nextErrors).length === 0;
  };

  const validateNikahFiles = () => {
    const nextErrors: Record<string, string> = {};

    nikahFileFields.forEach((field) => {
      const fileError = getNikahFileError(
        field.label,
        nikahFiles[field.name] ?? null
      );

      if (fileError) {
        nextErrors[field.name] = fileError;
      }
    });

    setNikahErrors((current) => {
      const cleaned = { ...current };
      nikahFileFields.forEach((field) => {
        delete cleaned[field.name];
      });
      return { ...cleaned, ...nextErrors };
    });

    return Object.keys(nextErrors).length === 0;
  };

  const validateNikahApplicant = () => {
    const isValid =
      selectedNikahApplicant === "calon_istri" ||
      selectedNikahApplicant === "calon_suami";

    if (!isValid) {
      setNikahErrors((current) => ({
        ...current,
        pemohon_nikah: "Pilih pemohon pengantar nikah.",
      }));
    }

    return isValid;
  };

  const firstInvalidNikahStep = () => {
    if (!validateNikahApplicant()) return 2;
    if (!validateNikahFields(calonIstriFields)) return 3;
    if (!validateNikahFields(calonSuamiFields)) return 4;
    if (!validateNikahFields([...nikahParentFields.ayah, ...nikahParentFields.ibu])) return 5;
    if (!validateNikahFields(akadFields) || !validateNikahFiles()) return 6;

    return null;
  };

  const buildNikahPayload = () => {
    const payload = new FormData();
    const activeNikahTextFields = [
      { name: "pemohon_nikah", label: "Pemohon pengantar nikah" },
      ...calonIstriFields,
      ...calonSuamiFields,
      ...nikahParentFields.ayah,
      ...nikahParentFields.ibu,
      ...akadFields,
      { name: "pemohon_n2", label: "Nama pemohon N2" },
    ];

    payload.append("jenis_surat", "pengantar-nikah");
    payload.append("nama_pemohon", selectedNikahApplicantName);
    payload.append("nik", selectedNikahApplicantNik);

    activeNikahTextFields.forEach((field) => {
      const value =
        field.name === "pemohon_n2"
          ? selectedNikahApplicantName
          : normalizeAdditionalValue(nikahData[field.name]);

      if (!value) {
        return;
      }

      payload.append(`data_tambahan[${field.name}]`, value);
    });

    nikahFileFields.forEach((field) => {
      const file = nikahFiles[field.name];

      if (file) {
        payload.append(field.name, file);
      }
    });

    return payload;
  };

  const goToNextNikahStep = () => {
    if (step === 2 && validateNikahApplicant()) {
      setStep(3);
      return;
    }

    if (step === 3 && validateNikahFields(calonIstriFields)) {
      setStep(4);
      return;
    }

    if (step === 4 && validateNikahFields(calonSuamiFields)) {
      setStep(5);
      return;
    }

    if (step === 5 && validateNikahFields([...nikahParentFields.ayah, ...nikahParentFields.ibu])) {
      setStep(6);
      return;
    }

    if (step === 6 && validateNikahFields(akadFields) && validateNikahFiles()) {
      setValue("nama_pemohon", selectedNikahApplicantName);
      setValue("nik", selectedNikahApplicantNik);
      setStep(7);
    }
  };

  const submitNikahRequest = async () => {
    const invalidStep = firstInvalidNikahStep();
    const isStatementValid = await trigger("pernyataan");

    if (invalidStep || !isStatementValid) {
      setStep(invalidStep ?? 7);
      return;
    }

    setSubmitError("");
    setIsNikahSubmitting(true);

    try {
      const response = await submitLetterRequest(buildNikahPayload());

      sessionStorage.setItem("nomor_pengajuan_terakhir", response.nomor_pengajuan);
      setImageDownloadError("");
      setSubmission(response);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Pengajuan belum dapat dikirim."
      );
    } finally {
      setIsNikahSubmitting(false);
    }
  };

  const validateAdditionalFields = () => {
    if (!selectedLetterType) return false;

    let isValid = true;
    const additionalData = getValues("data_tambahan");

    selectedLetterType.fields.forEach((field) => {
      if (field.isRequired === false) {
        clearErrors(`data_tambahan.${field.name}`);
        return;
      }

      const value = normalizeAdditionalValue(additionalData[field.name]);

      if (!value) {
        setError(`data_tambahan.${field.name}`, {
          type: "required",
          message: `${field.label} wajib diisi.`,
        });
        isValid = false;
      } else {
        clearErrors(`data_tambahan.${field.name}`);
      }
    });

    return isValid;
  };

  const goToNextStep = async () => {
    if (step === 1) {
      const isValid = await trigger("jenis_surat");
      if (isValid && selectedLetterType) {
        setStep(2);
      }
      return;
    }

    if (isNikahForm) {
      goToNextNikahStep();
      return;
    }

    const isBaseValid = await trigger(["nama_pemohon", "nik"]);
    const isAdditionalValid = validateAdditionalFields();

    if (isBaseValid && isAdditionalValid) {
      setStep(3);
    }
  };

  const onSubmit = async (values: LetterFormValues) => {
    const letterType = findLetterType(letterTypes, values.jenis_surat);

    if (!letterType || !validateAdditionalFields()) {
      setStep(letterType ? 2 : 1);
      return;
    }

    setSubmitError("");

    const dataTambahan = letterType.fields.reduce<Record<string, string>>(
      (accumulator, field) => {
        accumulator[field.name] = normalizeAdditionalValue(
          values.data_tambahan[field.name]
        );
        return accumulator;
      },
      {}
    );

    try {
      const response = await submitLetterRequest({
        jenis_surat: letterType.code,
        nama_pemohon: values.nama_pemohon.trim(),
        nik: values.nik,
        data_tambahan: dataTambahan,
      });

      sessionStorage.setItem("nomor_pengajuan_terakhir", response.nomor_pengajuan);
      setImageDownloadError("");
      setSubmission(response);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Pengajuan belum dapat dikirim."
      );
    }
  };

  const handleDownloadSubmissionNumberImage = async (nomorPengajuan: string) => {
    setImageDownloadError("");
    setIsImageDownloading(true);

    try {
      await downloadSubmissionNumberImage(nomorPengajuan);
    } catch (err) {
      setImageDownloadError(
        err instanceof Error
          ? err.message
          : "Gambar nomor pengajuan belum dapat diunduh."
      );
    } finally {
      setIsImageDownloading(false);
    }
  };

  if (submission) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-gray-900">
          Pengajuan Berhasil Dikirim
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-gray-600">
          {submission.pesan}
        </p>
        <div className="mx-auto mt-6 max-w-md rounded-xl border border-dashed border-emerald-300 bg-emerald-50 p-5">
          <p className="text-sm font-medium text-emerald-700">Nomor Pengajuan</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-900">
            {submission.nomor_pengajuan}
          </p>
          <button
            type="button"
            onClick={() =>
              handleDownloadSubmissionNumberImage(submission.nomor_pengajuan)
            }
            disabled={isImageDownloading}
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-4 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:text-emerald-400"
          >
            <Download className="h-4 w-4" />
            {isImageDownloading ? "Menyiapkan gambar..." : "Unduh Gambar Nomor"}
          </button>
        </div>
        {imageDownloadError && (
          <p className="mx-auto mt-3 max-w-md rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {imageDownloadError}
          </p>
        )}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/surat/lacak"
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Lacak Status Surat
          </Link>
          <Link
            href="/surat"
            className="inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100"
          >
            Kembali ke Layanan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onKeyDown={(event) => {
        if (event.key !== "Enter" || step >= lastStep) {
          return;
        }

        const target = event.target;
        if (
          target instanceof HTMLTextAreaElement ||
          target instanceof HTMLButtonElement
        ) {
          return;
        }

        event.preventDefault();
        void goToNextStep();
      }}
      onSubmit={(event) => {
        if (step < lastStep) {
          event.preventDefault();
          void goToNextStep();
          return;
        }

        if (isNikahForm) {
          event.preventDefault();
          void submitNikahRequest();
          return;
        }

        void handleSubmit(onSubmit)(event);
      }}
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <StepIndicator
        currentStep={step}
        steps={isNikahForm ? nikahStepLabels : undefined}
      />

      <div className="mt-8">
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900">Pilih Jenis Surat</h2>
            <p className="mt-2 text-sm text-gray-600">
              Pilih layanan yang sesuai dengan kebutuhan administrasi Anda.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {letterTypes.map((letterType) => {
                const Icon = letterIcons[letterType.icon];
                const isSelected = selectedLetterType?.code === letterType.code;

                return (
                  <button
                    key={letterType.code}
                    type="button"
                    onClick={() => {
                      setValue("jenis_surat", letterType.code, {
                        shouldValidate: true,
                      });
                    }}
                    className={cn(
                      "flex min-h-28 items-start gap-3 rounded-xl border p-4 text-left transition-all",
                      isSelected
                        ? "border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100"
                        : "border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50"
                    )}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-gray-900">
                        {letterType.name}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-gray-600">
                        {letterType.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <FieldError message={errors.jenis_surat?.message} />
          </div>
        )}

        {step === 2 && selectedLetterType && !isNikahForm && (
          <div>
            <h2 className="text-xl font-bold text-gray-900">Data Pemohon</h2>
            <p className="mt-2 text-sm text-gray-600">
              Isi nama dan NIK sesuai dokumen kependudukan yang berlaku.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-gray-900">
                  Nama lengkap
                </span>
                <input
                  {...register("nama_pemohon")}
                  className={cn("mt-2", inputClass(Boolean(errors.nama_pemohon)))}
                  placeholder="Nama sesuai KTP"
                />
                <FieldError message={errors.nama_pemohon?.message} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-gray-900">NIK</span>
                <input
                  {...register("nik")}
                  inputMode="numeric"
                  className={cn("mt-2", inputClass(Boolean(errors.nik)))}
                  placeholder="16 digit NIK"
                />
                <FieldError message={errors.nik?.message} />
              </label>
            </div>

            {selectedLetterType.fields.length > 0 && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h3 className="font-semibold text-gray-900">
                  Data Tambahan {selectedLetterType.name}
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {selectedLetterType.fields.map((field) => (
                    <AdditionalFieldInput
                      key={field.name}
                      field={field}
                      register={register}
                      message={errors.data_tambahan?.[field.name]?.message}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && isNikahForm && (
          <NikahApplicantSection
            value={selectedNikahApplicant}
            message={nikahErrors.pemohon_nikah}
            onChange={updateNikahValue}
          />
        )}

        {step === 3 && isNikahForm && (
          <NikahSection
            title="Data Calon Istri"
            description="Lengkapi identitas calon istri sesuai dokumen kependudukan."
            fields={calonIstriFields}
            values={nikahData}
            errors={nikahErrors}
            onChange={updateNikahValue}
          />
        )}

        {step === 4 && isNikahForm && (
          <NikahSection
            title="Data Calon Suami"
            description="Lengkapi identitas calon suami sesuai dokumen kependudukan."
            fields={calonSuamiFields}
            values={nikahData}
            errors={nikahErrors}
            onChange={updateNikahValue}
          />
        )}

        {step === 5 && isNikahForm && (
          <div>
            <h2 className="text-xl font-bold text-gray-900">Data Orang Tua</h2>
            <p className="mt-2 text-sm text-gray-600">
              Isi data ayah dan ibu {selectedNikahApplicantLabel.toLowerCase()} untuk halaman N1 dan N5.
            </p>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <NikahFieldGroup
                title={`Ayah ${selectedNikahApplicantLabel.toLowerCase()}`}
                fields={nikahParentFields.ayah}
                values={nikahData}
                errors={nikahErrors}
                onChange={updateNikahValue}
              />
              <NikahFieldGroup
                title={`Ibu ${selectedNikahApplicantLabel.toLowerCase()}`}
                fields={nikahParentFields.ibu}
                values={nikahData}
                errors={nikahErrors}
                onChange={updateNikahValue}
              />
            </div>
          </div>
        )}

        {step === 6 && isNikahForm && (
          <div>
            <h2 className="text-xl font-bold text-gray-900">Akad & Lampiran</h2>
            <p className="mt-2 text-sm text-gray-600">
              Jadwal akad dipakai di N2, sedangkan lampiran diverifikasi admin
              sebelum surat diproses.
            </p>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <NikahFieldGroup
                title="Data akad"
                fields={akadFields}
                values={nikahData}
                errors={nikahErrors}
                onChange={updateNikahValue}
              />
              <NikahFileGroup
                fields={nikahFileFields}
                files={nikahFiles}
                errors={nikahErrors}
                onChange={updateNikahFile}
              />
            </div>
          </div>
        )}

        {step === 7 && isNikahForm && (
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Konfirmasi Pengajuan
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Periksa kembali data blanko Model N sebelum dikirim ke admin desa.
            </p>

            <div className="mt-5 space-y-5 rounded-xl bg-gray-50 p-5">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Pemohon</h3>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <SummaryItem label="Pihak pemohon" value={selectedNikahApplicantLabel} />
                  <SummaryItem label="Nama pemohon" value={selectedNikahApplicantName} />
                  <SummaryItem label="NIK pemohon" value={selectedNikahApplicantNik} />
                </dl>
              </div>
              <NikahSummary title="Calon Istri" fields={calonIstriFields} values={nikahData} />
              <NikahSummary title="Calon Suami" fields={calonSuamiFields} values={nikahData} />
              <NikahSummary title={`Orang Tua ${selectedNikahApplicantLabel}`} fields={[...nikahParentFields.ayah, ...nikahParentFields.ibu]} values={nikahData} />
              <NikahSummary title="Akad" fields={akadFields} values={nikahData} />
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Lampiran</h3>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  {nikahFileFields.map((field) => (
                    <SummaryItem
                      key={field.name}
                      label={field.label}
                      value={nikahFiles[field.name]?.name}
                    />
                  ))}
                </dl>
              </div>
            </div>

            <label className="mt-5 flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <input
                type="checkbox"
                {...register("pernyataan")}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>
                <span className="block text-sm font-semibold text-gray-900">
                  Saya menyatakan data dan lampiran yang diisi benar.
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-gray-600">
                  Pengajuan dapat ditolak apabila data atau lampiran tidak
                  sesuai dengan dokumen pendukung.
                </span>
                <FieldError message={errors.pernyataan?.message} />
              </span>
            </label>

            {submitError && (
              <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </p>
            )}
          </div>
        )}

        {step === 3 && selectedLetterType && !isNikahForm && (
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Konfirmasi Pengajuan
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Periksa kembali data sebelum dikirim ke admin desa.
            </p>

            <div className="mt-5 rounded-xl bg-gray-50 p-5">
              <dl className="grid gap-4 sm:grid-cols-2">
                <SummaryItem label="Jenis Surat" value={selectedLetterType.name} />
                <SummaryItem label="Nama Pemohon" value={getValues("nama_pemohon")} />
                <SummaryItem label="NIK" value={getValues("nik")} />
                {selectedLetterType.fields.map((field) => (
                  <SummaryItem
                    key={field.name}
                    label={field.label}
                    value={getValues("data_tambahan")[field.name]}
                  />
                ))}
              </dl>
            </div>

            <label className="mt-5 flex items-start gap-3 rounded-lg border border-gray-200 p-4">
              <input
                type="checkbox"
                {...register("pernyataan")}
                className="mt-1 h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>
                <span className="block text-sm font-semibold text-gray-900">
                  Saya menyatakan data yang diisi benar.
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-gray-600">
                  Pengajuan dapat ditolak apabila data tidak sesuai dengan
                  dokumen pendukung.
                </span>
                <FieldError message={errors.pernyataan?.message} />
              </span>
            </label>

            {submitError && (
              <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => setStep((value) => Math.max(1, value - 1))}
          disabled={step === 1 || isSubmitting || isNikahSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-4 w-4" />
          Kembali
        </button>

        {step < lastStep ? (
          <button
            type="button"
            onClick={goToNextStep}
            disabled={isNikahSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Lanjut
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type={isNikahForm ? "button" : "submit"}
            onClick={isNikahForm ? () => void submitNikahRequest() : undefined}
            disabled={isSubmitting || isNikahSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            <Send className="h-4 w-4" />
            {isSubmitting || isNikahSubmitting ? "Mengirim..." : "Kirim Pengajuan"}
          </button>
        )}
      </div>
    </form>
  );
}

interface AdditionalFieldInputProps {
  field: AdditionalField;
  register: ReturnType<typeof useForm<LetterFormValues>>["register"];
  message?: string;
}

function AdditionalFieldInput({
  field,
  register,
  message,
}: AdditionalFieldInputProps) {
  const path = `data_tambahan.${field.name}` as const;
  const isTextarea = field.type === "textarea";
  const isSelect = field.type === "select";

  return (
    <label className={cn("block", isTextarea && "sm:col-span-2")}>
      <span className="text-sm font-semibold text-gray-900">{field.label}</span>
      {isTextarea ? (
        <textarea
          {...register(path)}
          className={cn("mt-2 min-h-24 py-3", inputClass(Boolean(message)))}
          placeholder={field.placeholder}
        />
      ) : isSelect ? (
        <select
          {...register(path)}
          className={cn("mt-2", inputClass(Boolean(message)))}
        >
          <option value="">{field.placeholder || "Pilih opsi"}</option>
          {(field.options ?? []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...register(path)}
          type={field.type}
          inputMode={field.type === "number" ? "numeric" : undefined}
          className={cn("mt-2", inputClass(Boolean(message)))}
          placeholder={field.placeholder}
        />
      )}
      <FieldError message={message} />
    </label>
  );
}

interface NikahSectionProps {
  title: string;
  description: string;
  fields: NikahField[];
  values: Record<string, string>;
  errors: Record<string, string>;
  onChange: (name: string, value: string) => void;
}

function NikahApplicantSection({
  value,
  message,
  onChange,
}: {
  value: NikahApplicantRole;
  message?: string;
  onChange: (name: string, value: string) => void;
}) {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900">Pilih Pemohon</h2>
      <p className="mt-2 text-sm text-gray-600">
        Pilih pihak yang mengajukan dan akan dipakai untuk pelacakan pengajuan.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {nikahApplicantOptions.map((option) => {
          const Icon = option.icon;
          const isSelected = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange("pemohon_nikah", option.value)}
              className={cn(
                "flex min-h-28 items-start gap-3 rounded-xl border p-4 text-left transition-all",
                isSelected
                  ? "border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100"
                  : "border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50"
              )}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-gray-900">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-gray-600">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <FieldError message={message} />
    </div>
  );
}

function NikahSection({
  title,
  description,
  fields,
  values,
  errors,
  onChange,
}: NikahSectionProps) {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      <p className="mt-2 text-sm text-gray-600">{description}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <NikahInput
            key={field.name}
            field={field}
            value={values[field.name] ?? ""}
            message={errors[field.name]}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
}

interface NikahFieldGroupProps {
  title: string;
  fields: NikahField[];
  values: Record<string, string>;
  errors: Record<string, string>;
  onChange: (name: string, value: string) => void;
}

function NikahFieldGroup({
  title,
  fields,
  values,
  errors,
  onChange,
}: NikahFieldGroupProps) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {fields.map((field) => (
          <NikahInput
            key={field.name}
            field={field}
            value={values[field.name] ?? ""}
            message={errors[field.name]}
            onChange={onChange}
          />
        ))}
      </div>
    </section>
  );
}

function NikahInput({
  field,
  value,
  message,
  onChange,
}: {
  field: NikahField;
  value: string;
  message?: string;
  onChange: (name: string, value: string) => void;
}) {
  const isTextarea = field.type === "textarea";

  return (
    <label className={cn("block", isTextarea && "sm:col-span-2 lg:col-span-1")}>
      <span className="text-sm font-semibold text-gray-900">{field.label}</span>
      {isTextarea ? (
        <textarea
          value={value}
          onChange={(event) => onChange(field.name, event.target.value)}
          className={cn("mt-2 min-h-24 py-3", inputClass(Boolean(message)))}
          placeholder={field.placeholder}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(field.name, event.target.value)}
          type={field.type ?? "text"}
          inputMode={field.name.includes("nik") ? "numeric" : undefined}
          className={cn("mt-2", inputClass(Boolean(message)))}
          placeholder={field.placeholder}
        />
      )}
      <FieldError message={message} />
    </label>
  );
}

function NikahFileGroup({
  fields,
  files,
  errors,
  onChange,
}: {
  fields: NikahFileField[];
  files: Record<string, File | null>;
  errors: Record<string, string>;
  onChange: (name: string, file: File | null) => void;
}) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-gray-900">Upload lampiran</h3>
      <p className="mt-1 text-sm text-gray-600">
        File dapat berupa JPG, PNG, atau PDF dengan ukuran maksimal 5MB.
      </p>
      <div className="mt-4 grid gap-3">
        {fields.map((field) => (
          <label
            key={field.name}
            className={cn(
              "block rounded-lg border border-gray-200 p-3 transition-colors",
              errors[field.name] && "border-red-300 bg-red-50"
            )}
          >
            <span className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                {files[field.name] ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-gray-900">
                  {field.label}
                </span>
                <span className="mt-1 block truncate text-xs text-gray-500">
                  {files[field.name]?.name ?? "Belum ada file dipilih"}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={(event) =>
                    onChange(field.name, event.target.files?.[0] ?? null)
                  }
                  className="mt-3 block w-full text-xs text-gray-600 file:mr-3 file:rounded-full file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                />
                <FieldError message={errors[field.name]} />
              </span>
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

function NikahSummary({
  title,
  fields,
  values,
}: {
  title: string;
  fields: NikahField[];
  values: Record<string, string>;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <SummaryItem
            key={field.name}
            label={field.label}
            value={values[field.name]}
          />
        ))}
      </dl>
    </div>
  );
}

function SummaryItem({
  label,
  value,
  className,
}: {
  label: string;
  value?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-line font-semibold text-gray-900">
        {value || "-"}
      </dd>
    </div>
  );
}
