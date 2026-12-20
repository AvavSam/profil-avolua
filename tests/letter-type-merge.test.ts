import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { letterTypes } from "@/data/letter-types";
import { mergePublicLetterTypes } from "@/lib/letter-type-merge";

describe("mergePublicLetterTypes", () => {
  it("falls back to local letterTypes when public list is empty", () => {
    assert.deepEqual(mergePublicLetterTypes([]), letterTypes);
  });

  it("merges known letter type names while keeping local icon, description, and fallback fields", () => {
    const merged = mergePublicLetterTypes([
      {
        kode_surat: "usaha",
        nama_surat: "Surat Keterangan Usaha (SKU)",
        field_tambahan: null,
      },
    ]);

    const localUsaha = letterTypes.find((item) => item.code === "usaha");
    assert.ok(localUsaha);
    assert.equal(merged.length, 1);
    assert.equal(merged[0].code, "usaha");
    assert.equal(merged[0].name, "Surat Keterangan Usaha (SKU)");
    assert.equal(merged[0].icon, localUsaha.icon);
    assert.equal(merged[0].description, localUsaha.description);
    assert.deepEqual(merged[0].fields, localUsaha.fields);
  });

  it("maps and normalizes dynamic public fields, filtering invalid entries", () => {
    const merged = mergePublicLetterTypes([
      {
        kode_surat: "domisili",
        nama_surat: "Surat Domisili Baru",
        field_tambahan: {
          field_wajib: [
            {
              name: "rt_rw",
              label: "RT / RW",
              type: "text",
              placeholder: "001/002",
              is_required: false,
            },
            {
              name: "kategori_warga",
              label: "Kategori",
              type: "select",
              options: ["Tetap", "Sementara"],
            },
            {
              name: "catatan",
              label: "Catatan",
              type: "unsupported_widget",
            },
            {
              name: "",
              label: "Missing Name",
              type: "text",
            },
            {
              name: "missing_label",
              type: "text",
            },
          ],
        },
      },
    ]);

    assert.equal(merged.length, 1);
    assert.deepEqual(merged[0].fields, [
      {
        name: "rt_rw",
        label: "RT / RW",
        type: "text",
        placeholder: "001/002",
        isRequired: false,
        options: [],
      },
      {
        name: "kategori_warga",
        label: "Kategori",
        type: "select",
        placeholder: "",
        isRequired: true,
        options: ["Tetap", "Sementara"],
      },
      {
        name: "catatan",
        label: "Catatan",
        type: "text",
        placeholder: "",
        isRequired: true,
        options: [],
      },
    ]);
  });

  it("creates a fallback entry for unknown backend letter codes", () => {
    const merged = mergePublicLetterTypes([
      {
        kode_surat: "surat-khusus",
        nama_surat: "Surat Keterangan Khusus",
        field_tambahan: {
          field_wajib: [
            {
              name: "keperluan",
              label: "Keperluan",
              type: "textarea",
            },
          ],
        },
      },
    ]);

    assert.equal(merged.length, 1);
    assert.deepEqual(merged[0], {
      code: "surat-khusus",
      name: "Surat Keterangan Khusus",
      description: "Layanan surat aktif dari kantor Desa Avolua.",
      icon: "FileQuestion",
      fields: [
        {
          name: "keperluan",
          label: "Keperluan",
          type: "textarea",
          placeholder: "",
          isRequired: true,
          options: [],
        },
      ],
    });
  });
});
