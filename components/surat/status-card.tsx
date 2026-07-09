"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Download,
  XCircle,
} from "lucide-react";
import {
  getLetterDownloadUrl,
  type LetterStatus,
  type LetterTrackingResponse,
} from "@/lib/surat-api";
import { cn } from "@/lib/utils";

interface StatusCardProps {
  result: LetterTrackingResponse;
}

const statusConfig: Record<
  string,
  {
    label: string;
    description: string;
    icon: typeof Clock3;
    className: string;
  }
> = {
  menunggu: {
    label: "Menunggu Verifikasi",
    description: "Pengajuan sudah diterima dan menunggu pemeriksaan admin desa.",
    icon: Clock3,
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  disetujui: {
    label: "Disetujui",
    description: "Surat sudah disetujui. Silakan unduh dokumen anda.",
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  ditolak: {
    label: "Ditolak",
    description: "Pengajuan belum dapat diproses. Hubungi kantor desa untuk detail.",
    icon: XCircle,
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function normalizeStatus(status: LetterStatus) {
  return status.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function formatDate(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: value.includes(":") ? "short" : undefined,
    timeZone: "Asia/Makassar",
  }).format(date);
}

function getStatusConfig(status: LetterStatus) {
  const normalizedStatus = normalizeStatus(status);

  return (
    statusConfig[normalizedStatus] ?? {
      label: normalizedStatus
        .split("_")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" "),
      description: "Status pengajuan mengikuti pembaruan dari dashboard desa.",
      icon: Clock3,
      className: "border-gray-200 bg-gray-50 text-gray-700",
    }
  );
}

export function StatusCard({ result }: StatusCardProps) {
  const [downloadError, setDownloadError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const config = getStatusConfig(result.status);
  const Icon = config.icon;
  const normalizedStatus = normalizeStatus(result.status);
  const filePdfUrl = result.file_pdf?.startsWith("http") ? result.file_pdf : null;
  const directDownloadUrl = result.download_url ?? filePdfUrl;
  const canFetchDownloadUrl =
    normalizedStatus === "disetujui" &&
    Boolean(result.kode_pengajuan) &&
    Boolean(result.file_pdf);
  const canDownload = Boolean(directDownloadUrl) || canFetchDownloadUrl;

  const handleDownload = async () => {
    setDownloadError("");
    setIsDownloading(true);

    try {
      const downloadUrl =
        directDownloadUrl ??
        (result.kode_pengajuan
          ? await getLetterDownloadUrl(result.kode_pengajuan)
          : null);

      if (!downloadUrl) {
        throw new Error("Link unduhan surat belum tersedia.");
      }

      window.open(downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : "Surat belum dapat diunduh."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">Kode Pengajuan</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {result.kode_pengajuan}
          </h2>
        </div>
        <span
          className={cn(
            "inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold",
            config.className
          )}
        >
          <Icon className="h-4 w-4" />
          {config.label}
        </span>
      </div>

      <p className="mt-5 rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
        {config.description}
      </p>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-gray-500">Jenis Surat</dt>
          <dd className="mt-1 font-semibold text-gray-900">
            {result.jenis_surat.nama_surat}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Nama Pemohon</dt>
          <dd className="mt-1 font-semibold text-gray-900">
            {result.pemohon.nama_lengkap}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Nomor Surat</dt>
          <dd className="mt-1 text-gray-900">{result.nomor_surat ?? "-"}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">NIK Pemohon</dt>
          <dd className="mt-1 text-gray-900">{result.pemohon.nik}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Tanggal Pengajuan</dt>
          <dd className="mt-1 text-gray-900">
            {formatDate(result.tanggal_pengajuan)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Tanggal Review</dt>
          <dd className="mt-1 text-gray-900">
            {formatDate(result.tanggal_review)}
          </dd>
        </div>
      </dl>

      {result.catatan_penolakan && (
        <div className="mt-6 rounded-lg border border-red-100 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-800">Catatan</p>
          <p className="mt-1 text-sm leading-relaxed text-red-700">
            {result.catatan_penolakan}
          </p>
        </div>
      )}

      {canDownload && (
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300 sm:w-auto"
        >
          <Download className="h-4 w-4" />
          {isDownloading ? "Menyiapkan unduhan..." : "Unduh Surat"}
        </button>
      )}

      {downloadError && (
        <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {downloadError}
        </p>
      )}
    </article>
  );
}
