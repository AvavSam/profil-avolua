import type { LetterTypeCode } from "@/data/letter-types";
import { normalizeApiBaseUrl, parseApiError } from "@/lib/api-helpers";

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
  | "menunggu"
  | "disetujui"
  | "ditolak"
  | string;

export type LetterTrackingResponse = {
  kode_pengajuan: string | null;
  nomor_surat: string | null;
  status: LetterStatus;
  catatan_penolakan: string | null;
  data_tambahan?: unknown;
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
    tanggal_lahir?: string | null;
  };
};

type ApiDataResponse<T> = {
  data: T;
};

function getApiBaseUrl() {
  return normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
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
