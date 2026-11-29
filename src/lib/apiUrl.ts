export function normalizeApiUrl(rawUrl: string | undefined): string {
  return (rawUrl ?? "").trim().replace(/\/+$/, "");
}

export const API_URL = normalizeApiUrl(import.meta.env.VITE_API_URL);
