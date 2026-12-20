import { useApiData } from "@/lib/site-config";

export type PublicStatistics = {
  total_penduduk: number;
  laki_laki: number;
  perempuan: number;
  per_dusun: Record<string, number>;
  per_agama: Record<string, number>;
  per_pendidikan: Record<string, number>;
  per_pekerjaan: Record<string, number>;
  per_status_kawin: Record<string, number>;
};

export type PublicGalleryItem = {
  id: number;
  judul: string;
  deskripsi: string | null;
  foto_url: string;
  created_at: string | null;
};

export type PublicProfile = {
  visi: string;
  misi: string[];
  struktur_pemerintahan: Array<{
    jabatan: string;
    nama: string;
    foto_url: string | null;
  }>;
};

export type PublicAdditionalField = {
  name?: string;
  label?: string;
  type?: string;
  placeholder?: string;
  options?: string[] | null;
  is_required?: boolean;
};

export type PublicLetterType = {
  kode_surat: string;
  nama_surat: string;
  field_tambahan?: {
    field_wajib?: PublicAdditionalField[];
  } | null;
};

export type PublicNewsCategory = "berita" | "pengumuman";

export type PublicNewsItem = {
  id: number;
  judul: string;
  slug: string;
  kategori: PublicNewsCategory;
  ringkasan: string | null;
  thumbnail_url: string | null;
  published_at: string | null;
  author: {
    name: string | null;
  };
};

type PublicNewsDetail = PublicNewsItem & {
  isi: string;
};

export type PublicRegulation = {
  id: number;
  nomor_perdes: string;
  judul: string;
  tahun: number;
  tentang: string;
  published_at: string | null;
  download_url: string;
};

type PaginatedResponse<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type ApiDataResponse<T> = {
  data: T;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

function getPublicApiBaseUrl() {
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi.");
  }

  const baseUrl = apiBaseUrl.replace(/\/$/, "");

  if (baseUrl.endsWith("/api/v1")) {
    return baseUrl;
  }

  if (baseUrl.endsWith("/api")) {
    return `${baseUrl}/v1`;
  }

  return `${baseUrl}/api/v1`;
}

function emptyPage<T>(perPage = 12): PaginatedResponse<T> {
  return {
    data: [],
    current_page: 1,
    last_page: 1,
    per_page: perPage,
    total: 0,
  };
}

async function fetchPublicJson<T>(path: string): Promise<T | null> {
  if (!useApiData) {
    return null;
  }

  try {
    const response = await fetch(`${getPublicApiBaseUrl()}${path}`, {
      cache: "force-cache",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getPublicStatistics() {
  const body =
    await fetchPublicJson<ApiDataResponse<PublicStatistics>>("/statistik");

  return body?.data ?? null;
}

export async function getPublicGallery(perPage = 12) {
  return (
    (await fetchPublicJson<PaginatedResponse<PublicGalleryItem>>(
      `/galeri?per_page=${perPage}`,
    )) ?? emptyPage<PublicGalleryItem>(perPage)
  );
}

export async function getPublicProfile() {
  const body = await fetchPublicJson<ApiDataResponse<PublicProfile>>("/profil");

  return body?.data ?? null;
}

export async function getPublicLetterTypes() {
  const body =
    await fetchPublicJson<ApiDataResponse<PublicLetterType[]>>("/jenis-surat");

  return body?.data ?? [];
}

async function getPublicNewsList({
  kategori,
  page = 1,
  perPage = 9,
}: {
  kategori?: PublicNewsCategory;
  page?: number;
  perPage?: number;
}) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });

  if (kategori) {
    params.set("kategori", kategori);
  }

  return (
    (await fetchPublicJson<PaginatedResponse<PublicNewsItem>>(
      `/berita?${params.toString()}`,
    )) ?? emptyPage<PublicNewsItem>(perPage)
  );
}

export async function getPublicNewsDetail(slug: string) {
  const body = await fetchPublicJson<ApiDataResponse<PublicNewsDetail>>(
    `/berita/${encodeURIComponent(slug)}`,
  );

  return body?.data ?? null;
}

export async function getAllPublicNews(kategori?: PublicNewsCategory) {
  const firstPage = await getPublicNewsList({ kategori, page: 1, perPage: 100 });
  const items = [...firstPage.data];
  const maxPages = Math.min(firstPage.last_page, 20);

  for (let page = 2; page <= maxPages; page += 1) {
    const nextPage = await getPublicNewsList({ kategori, page, perPage: 100 });
    items.push(...nextPage.data);
  }

  return items;
}

export async function getLatestPublicNews(limit = 3, kategori?: PublicNewsCategory) {
  const firstPage = await getPublicNewsList({ kategori, page: 1, perPage: limit });

  return firstPage.data.slice(0, limit);
}

export async function getPublicNewsSlugs() {
  const news = await getAllPublicNews();

  return news.map((item) => item.slug);
}

async function getPublicRegulations({
  tahun,
  page = 1,
  perPage = 12,
}: {
  tahun?: string;
  page?: number;
  perPage?: number;
}) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });

  if (tahun) {
    params.set("tahun", tahun);
  }

  return (
    (await fetchPublicJson<PaginatedResponse<PublicRegulation>>(
      `/peraturan-desa?${params.toString()}`,
    )) ?? emptyPage<PublicRegulation>(perPage)
  );
}

export async function getLatestPublicRegulations(limit = 3) {
  const firstPage = await getPublicRegulations({ page: 1, perPage: limit });

  return firstPage.data.slice(0, limit);
}

export async function getAllPublicRegulations() {
  const firstPage = await getPublicRegulations({ page: 1, perPage: 100 });
  const items = [...firstPage.data];
  const maxPages = Math.min(firstPage.last_page, 20);

  for (let page = 2; page <= maxPages; page += 1) {
    const nextPage = await getPublicRegulations({ page, perPage: 100 });
    items.push(...nextPage.data);
  }

  return items;
}
