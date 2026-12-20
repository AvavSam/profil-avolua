type ApiErrorBody = {
  pesan?: string;
  message?: string;
  errors?: Record<string, string[]>;
};

const DEFAULT_API_ERROR_MESSAGE = "Permintaan belum dapat diproses.";

export function normalizeApiBaseUrl(rawUrl: string | undefined): string {
  const trimmed = rawUrl?.trim();

  if (!trimmed) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL belum dikonfigurasi.");
  }

  const baseUrl = trimmed.replace(/\/+$/, "");

  if (baseUrl.endsWith("/api/v1")) {
    return baseUrl.replace(/\/v1$/, "");
  }

  return baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;
}

export function normalizePublicApiBaseUrl(rawUrl: string | undefined): string {
  return `${normalizeApiBaseUrl(rawUrl)}/v1`;
}

export async function parseApiError(
  response: Pick<Response, "json">
): Promise<string> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    const firstValidationError = body.errors
      ? Object.values(body.errors)
          .flat()
          .find((entry) => Boolean(entry))
      : undefined;

    return (
      firstValidationError ??
      body.pesan ??
      body.message ??
      DEFAULT_API_ERROR_MESSAGE
    );
  } catch {
    return DEFAULT_API_ERROR_MESSAGE;
  }
}
