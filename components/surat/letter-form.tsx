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
  Send,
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
  const [imageDownloadError, setImageDownloadError] = useState("");
  const [isImageDownloading, setIsImageDownloading] = useState(false);
  const [submission, setSubmission] = useState<LetterSubmissionResponse | null>(null);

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
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <StepIndicator currentStep={step} />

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

        {step === 2 && selectedLetterType && (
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

        {step === 3 && selectedLetterType && (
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
          disabled={step === 1 || isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="h-4 w-4" />
          Kembali
        </button>

        {step < 3 ? (
          <button
            type="button"
            onClick={goToNextStep}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Lanjut
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? "Mengirim..." : "Kirim Pengajuan"}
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

  return (
    <label className={cn("block", isTextarea && "sm:col-span-2")}>
      <span className="text-sm font-semibold text-gray-900">{field.label}</span>
      {isTextarea ? (
        <textarea
          {...register(path)}
          className={cn("mt-2 min-h-24 py-3", inputClass(Boolean(message)))}
          placeholder={field.placeholder}
        />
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
