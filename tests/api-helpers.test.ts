import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  normalizeApiBaseUrl,
  normalizePublicApiBaseUrl,
  parseApiError,
} from "@/lib/api-helpers";
import {
  getLetterHistory,
  submitLetterRequest,
  trackLetterRequest,
} from "@/lib/surat-api";

const originalFetch = globalThis.fetch;
const originalApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalApiBaseUrl === undefined) {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  } else {
    process.env.NEXT_PUBLIC_API_BASE_URL = originalApiBaseUrl;
  }
});

describe("normalizeApiBaseUrl and normalizePublicApiBaseUrl", () => {
  it("throws when NEXT_PUBLIC_API_BASE_URL is missing or blank", () => {
    assert.throws(
      () => normalizeApiBaseUrl(undefined),
      /NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi/
    );
    assert.throws(
      () => normalizeApiBaseUrl("   "),
      /NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi/
    );
    assert.throws(
      () => normalizePublicApiBaseUrl(""),
      /NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi/
    );
  });

  it("normalizes base URLs consistently with or without /api and /api/v1 suffixes", () => {
    const variants = [
      "http://avolua-dashboard.ddev.site",
      "http://avolua-dashboard.ddev.site/",
      "http://avolua-dashboard.ddev.site/api",
      "http://avolua-dashboard.ddev.site/api/",
      "http://avolua-dashboard.ddev.site/api/v1",
      " http://avolua-dashboard.ddev.site/api/v1/// ",
    ];

    for (const input of variants) {
      assert.equal(
        normalizeApiBaseUrl(input),
        "http://avolua-dashboard.ddev.site/api"
      );
      assert.equal(
        normalizePublicApiBaseUrl(input),
        "http://avolua-dashboard.ddev.site/api/v1"
      );
    }
  });
});

describe("parseApiError", () => {
  it("prioritizes the first Laravel validation error from errors map", async () => {
    const response = new Response(
      JSON.stringify({
        message: "The given data was invalid.",
        pesan: "Validasi gagal.",
        errors: {
          nik: ["NIK wajib 16 digit."],
          nama_pemohon: ["Nama wajib diisi."],
        },
      }),
      { status: 422 }
    );

    assert.equal(await parseApiError(response), "NIK wajib 16 digit.");
  });

  it("falls back to pesan, then message, then default error text", async () => {
    const withPesan = new Response(
      JSON.stringify({ pesan: "Pengajuan tidak ditemukan.", message: "Not found" }),
      { status: 404 }
    );
    const withMessage = new Response(
      JSON.stringify({ message: "Server sedang sibuk." }),
      { status: 500 }
    );
    const withEmptyBody = new Response(JSON.stringify({}), { status: 400 });
    const withInvalidJson = new Response("<html>502 Bad Gateway</html>", {
      status: 502,
    });

    assert.equal(await parseApiError(withPesan), "Pengajuan tidak ditemukan.");
    assert.equal(await parseApiError(withMessage), "Server sedang sibuk.");
    assert.equal(
      await parseApiError(withEmptyBody),
      "Permintaan belum dapat diproses."
    );
    assert.equal(
      await parseApiError(withInvalidJson),
      "Permintaan belum dapat diproses."
    );
  });
});

describe("surat-api client helpers", () => {
  it("posts JSON payload to /api/v1/pengajuan and returns parsed response", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://avolua.test/api/v1";

    let capturedUrl = "";
    let capturedInit: RequestInit | undefined;

    globalThis.fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedInit = init;
      return new Response(
        JSON.stringify({
          success: true,
          nomor_pengajuan: "AVL-2026-001",
          pesan: "Berhasil diajukan.",
        }),
        { status: 201 }
      );
    };

    const result = await submitLetterRequest({
      jenis_surat: "domisili",
      nama_pemohon: "Budi Santoso",
      nik: "7208010101010001",
      data_tambahan: {},
    });

    assert.equal(capturedUrl, "http://avolua.test/api/v1/pengajuan");
    assert.equal(capturedInit?.method, "POST");
    assert.deepEqual(capturedInit?.headers, {
      "Content-Type": "application/json",
      Accept: "application/json",
    });
    assert.equal(result.nomor_pengajuan, "AVL-2026-001");
  });

  it("omits Content-Type header when submitting FormData", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://avolua.test";

    let capturedHeaders: HeadersInit | undefined;

    globalThis.fetch = async (_input, init) => {
      capturedHeaders = init?.headers;
      return new Response(
        JSON.stringify({
          success: true,
          nomor_pengajuan: "AVL-2026-002",
          pesan: "OK",
        }),
        { status: 201 }
      );
    };

    const formData = new FormData();
    formData.set("jenis_surat", "domisili");

    await submitLetterRequest(formData);
    assert.deepEqual(capturedHeaders, { Accept: "application/json" });
  });

  it("unwraps data on tracking/history success and throws parsed API error on failure", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://avolua.test/api";

    globalThis.fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/status")) {
        return new Response(
          JSON.stringify({
            data: {
              kode_pengajuan: "AVL-2026-001",
              nomor_surat: null,
              status: "menunggu",
              catatan_penolakan: null,
              file_pdf: null,
              download_url: null,
              tanggal_pengajuan: "2026-07-07",
              tanggal_review: null,
              jenis_surat: { kode_surat: "domisili", nama_surat: "Domisili" },
              pemohon: { nik: "7208010101010001", nama_lengkap: "Budi" },
            },
          }),
          { status: 200 }
        );
      }

      return new Response(
        JSON.stringify({ pesan: "Riwayat tidak ditemukan." }),
        { status: 404 }
      );
    };

    const status = await trackLetterRequest({
      kode_pengajuan: "AVL-2026-001",
      nik: "7208010101010001",
    });
    assert.equal(status.status, "menunggu");

    await assert.rejects(
      () =>
        getLetterHistory({
          nik: "7208010101010001",
          tanggal_lahir: "1990-01-01",
        }),
      /Riwayat tidak ditemukan\./
    );
  });
});
