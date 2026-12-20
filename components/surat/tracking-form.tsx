"use client";

import { useState, useSyncExternalStore } from "react";
import { CalendarDays, History, Search } from "lucide-react";
import { StatusCard } from "@/components/surat/status-card";
import {
  getLetterHistory,
  trackLetterRequest,
  type LetterTrackingResponse,
} from "@/lib/surat-api";
import { cn } from "@/lib/utils";

type TrackingMode = "status" | "riwayat";

function inputClass() {
  return "min-h-12 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";
}

function subscribeToSessionStorage() {
  return () => {};
}

function getSavedSubmissionCode() {
  try {
    return sessionStorage.getItem("nomor_pengajuan_terakhir") ?? "";
  } catch {
    return "";
  }
}

function getServerSubmissionCode() {
  return "";
}

export function TrackingForm() {
  const savedKodePengajuan = useSyncExternalStore(
    subscribeToSessionStorage,
    getSavedSubmissionCode,
    getServerSubmissionCode
  );
  const [mode, setMode] = useState<TrackingMode>("status");
  const [kodePengajuanInput, setKodePengajuanInput] = useState<string | null>(
    null
  );
  const kodePengajuan = kodePengajuanInput ?? savedKodePengajuan;
  const [nikStatus, setNikStatus] = useState("");
  const [nikRiwayat, setNikRiwayat] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [result, setResult] = useState<LetterTrackingResponse | null>(null);
  const [history, setHistory] = useState<LetterTrackingResponse[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const resetResult = () => {
    setError("");
    setResult(null);
    setHistory([]);
  };

  const switchMode = (nextMode: TrackingMode) => {
    setMode(nextMode);
    resetResult();
  };

  const handleStatusSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedKodePengajuan = kodePengajuan.trim();

    if (trimmedKodePengajuan.length < 3) {
      setError("Masukkan kode pengajuan yang valid.");
      setResult(null);
      setHistory([]);
      return;
    }

    if (!/^\d{16}$/.test(nikStatus)) {
      setError("NIK harus tepat 16 digit angka.");
      setResult(null);
      setHistory([]);
      return;
    }

    setIsLoading(true);
    resetResult();

    try {
      const response = await trackLetterRequest({
        kode_pengajuan: trimmedKodePengajuan,
        nik: nikStatus,
      });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status belum dapat dilacak.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleHistorySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!/^\d{16}$/.test(nikRiwayat)) {
      setError("NIK harus tepat 16 digit angka.");
      setResult(null);
      setHistory([]);
      return;
    }

    if (!tanggalLahir) {
      setError("Tanggal lahir wajib diisi.");
      setResult(null);
      setHistory([]);
      return;
    }

    setIsLoading(true);
    resetResult();

    try {
      const response = await getLetterHistory({
        nik: nikRiwayat,
        tanggal_lahir: tanggalLahir,
      });
      setHistory(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Riwayat belum dapat dimuat.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-2 shadow-sm">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => switchMode("status")}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors",
              mode === "status"
                ? "bg-emerald-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            <Search className="h-4 w-4" />
            Cek Status
          </button>
          <button
            type="button"
            onClick={() => switchMode("riwayat")}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors",
              mode === "riwayat"
                ? "bg-emerald-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            <History className="h-4 w-4" />
            Riwayat
          </button>
        </div>
      </div>

      {mode === "status" && (
        <form
          onSubmit={handleStatusSubmit}
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="kode-pengajuan"
                className="text-sm font-semibold text-gray-900"
              >
                Kode pengajuan
              </label>
              <input
                id="kode-pengajuan"
                value={kodePengajuan}
                onChange={(event) => setKodePengajuanInput(event.target.value)}
                placeholder="Contoh: AVO-SRT-2026-0001"
                className={cn("mt-2", inputClass())}
              />
            </div>
            <div>
              <label
                htmlFor="nik-status"
                className="text-sm font-semibold text-gray-900"
              >
                NIK
              </label>
              <input
                id="nik-status"
                value={nikStatus}
                onChange={(event) =>
                  setNikStatus(event.target.value.replace(/\D/g, "").slice(0, 16))
                }
                inputMode="numeric"
                autoComplete="off"
                placeholder="16 digit NIK"
                className={cn("mt-2", inputClass())}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300 sm:w-auto"
          >
            <Search className="h-4 w-4" />
            {isLoading ? "Melacak..." : "Lacak Pengajuan"}
          </button>
          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </form>
      )}

      {mode === "riwayat" && (
        <form
          onSubmit={handleHistorySubmit}
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nik-riwayat"
                className="text-sm font-semibold text-gray-900"
              >
                NIK
              </label>
              <input
                id="nik-riwayat"
                value={nikRiwayat}
                onChange={(event) =>
                  setNikRiwayat(event.target.value.replace(/\D/g, "").slice(0, 16))
                }
                inputMode="numeric"
                autoComplete="off"
                placeholder="16 digit NIK"
                className={cn("mt-2", inputClass())}
              />
            </div>
            <div>
              <label
                htmlFor="tanggal-lahir"
                className="text-sm font-semibold text-gray-900"
              >
                Tanggal lahir
              </label>
              <input
                id="tanggal-lahir"
                type="date"
                value={tanggalLahir}
                onChange={(event) => setTanggalLahir(event.target.value)}
                className={cn("mt-2", inputClass())}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300 sm:w-auto"
          >
            <CalendarDays className="h-4 w-4" />
            {isLoading ? "Memuat..." : "Lihat Riwayat"}
          </button>
          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </form>
      )}

      {result && <StatusCard result={result} />}

      {mode === "riwayat" && history.length === 0 && !isLoading && !error && (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-sm text-gray-600">
          Riwayat pengajuan akan muncul setelah NIK dan tanggal lahir berhasil
          diverifikasi.
        </p>
      )}

      {history.length > 0 && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Riwayat Pengajuan</h2>
            <p className="mt-1 text-sm text-gray-600">
              Ditemukan {history.length} pengajuan untuk identitas tersebut.
            </p>
          </div>
          {history.map((item, index) => (
            <StatusCard
              key={item.kode_pengajuan ?? `${item.jenis_surat.kode_surat}-${index}`}
              result={item}
            />
          ))}
        </div>
      )}
    </div>
  );
}
