import type { LetterTypeCode } from "@/data/letter-types";

export type LetterSubmissionJsonPayload = {
  jenis_surat: LetterTypeCode;
  nama_pemohon: string;
  nik: string;
  data_tambahan: Record<string, string>;
};

export type LetterSubmissionPayload = LetterSubmissionJsonPayload | FormData;

export type LetterSubmissionResponse = {
  success: boolean;
  nomor_pengajuan: string;
  pesan: string;
};

export type LetterStatus =
  | "diajukan"
  | "menunggu"
  | "diverifikasi"
  | "diproses"
  | "menunggu_ttd"
  | "selesai"
  | "ditolak"
  | "perlu_perbaikan"
  | string;

export type LetterTrackingResponse = {
  kode_pengajuan: string | null;
  nomor_surat: string | null;
  status: LetterStatus;
  catatan_penolakan: string | null;
  data_tambahan: unknown[] | null;
  file_pdf: string | null;
  download_url: string | null;
  tanggal_pengajuan: string;
  tanggal_review: string | null;
  jenis_surat: {
    kode_surat: string;
    nama_surat: string;
  };
  pemohon: {
    nik: string;
    nama_lengkap: string;
    tanggal_lahir: string;
  };
};

type ApiDataResponse<T> = {
  data: T;
};

type ApiErrorBody = {
  pesan?: string;
  message?: string;
  errors?: Record<string, string[]>;
};

type LetterDownloadResponse = {
  download_url?: string | null;
  url?: string | null;
  file_pdf?: string | null;
  data?: {
    download_url?: string | null;
    url?: string | null;
    file_pdf?: string | null;
  } | null;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

function getApiBaseUrl() {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi.");
  }

  const baseUrl = apiBaseUrl.replace(/\/$/, "");

  return baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;
}

async function parseApiError(response: Response) {
  try {
    const body = (await response.json()) as ApiErrorBody;
    const firstValidationError = body.errors
      ? Object.values(body.errors).flat().at(0)
      : undefined;

    return (
      firstValidationError ??
      body.pesan ??
      body.message ??
      "Permintaan belum dapat diproses."
    );
  } catch {
    return "Permintaan belum dapat diproses.";
  }
}

export async function submitLetterRequest(payload: LetterSubmissionPayload) {
  const isFormData = payload instanceof FormData;
  const response = await fetch(`${getApiBaseUrl()}/v1/pengajuan`, {
    method: "POST",
    headers: isFormData
      ? {
          Accept: "application/json",
        }
      : {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
    body: isFormData ? payload : JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return (await response.json()) as LetterSubmissionResponse;
}

export type LetterStatusPayload = {
  kode_pengajuan: string;
  nik: string;
};

export type LetterHistoryPayload = {
  nik: string;
  tanggal_lahir: string;
};

export async function trackLetterRequest(payload: LetterStatusPayload) {
  const response = await fetch(`${getApiBaseUrl()}/v1/pengajuan/status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  const body = (await response.json()) as ApiDataResponse<LetterTrackingResponse>;

  return body.data;
}

export async function getLetterHistory(payload: LetterHistoryPayload) {
  const response = await fetch(`${getApiBaseUrl()}/v1/pengajuan/riwayat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  const body = (await response.json()) as ApiDataResponse<LetterTrackingResponse[]>;

  return body.data;
}

export async function getLetterDownloadUrl(kodePengajuan: string) {
  const response = await fetch(
    `${getApiBaseUrl()}/v1/pengajuan/${encodeURIComponent(kodePengajuan)}/download`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  const body = (await response.json()) as LetterDownloadResponse;
  const downloadUrl =
    body.download_url ??
    body.url ??
    body.file_pdf ??
    body.data?.download_url ??
    body.data?.url ??
    body.data?.file_pdf;

  if (!downloadUrl) {
    throw new Error("Link unduhan surat belum tersedia.");
  }

  return downloadUrl;
}
