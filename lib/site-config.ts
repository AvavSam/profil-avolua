export type DataSource = "local" | "api";

const dataSourceValue =
  process.env.NEXT_PUBLIC_AVOLUA_DATA_SOURCE ??
  process.env.NEXT_PUBLIC_DATA_SOURCE ??
  "local";

function parseDataSource(value: string): DataSource {
  return value.toLowerCase() === "api" ? "api" : "local";
}

function isEnabled(value: string | undefined) {
  return value === "true" || value === "1";
}

export const siteConfig = {
  dataSource: parseDataSource(dataSourceValue),
  features: {
    surat: isEnabled(
      process.env.NEXT_PUBLIC_AVOLUA_FEATURE_SURAT ??
        process.env.NEXT_PUBLIC_FEATURE_SURAT,
    ),
    news: isEnabled(
      process.env.NEXT_PUBLIC_AVOLUA_FEATURE_NEWS ??
        process.env.NEXT_PUBLIC_FEATURE_NEWS,
    ),
    perdes: isEnabled(
      process.env.NEXT_PUBLIC_AVOLUA_FEATURE_PERDES ??
        process.env.NEXT_PUBLIC_FEATURE_PERDES,
    ),
  },
};

export const useApiData = siteConfig.dataSource === "api";
