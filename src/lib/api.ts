import type { Language } from "@/contexts/LanguageContext";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://api.pos.k-tech.uz/api/v1"
).replace(/\/+$/, "");

const DEFAULT_TIMEOUT_MS = 15000;

export type ApiLang = "UZ_LATN" | "RU";

export const toApiLang = (lang: Language): ApiLang => (lang === "ru" ? "RU" : "UZ_LATN");

export interface ApiErrorBody {
  errorMessage?: string;
  validationErrors?: { cause?: string }[];
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
}

/**
 * fetch wrapper: base URL, request timeout, safe JSON parsing.
 * Never throws on HTTP errors; throws only on network failure / timeout.
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: {
    method?: "GET" | "POST";
    lang: ApiLang;
    body?: unknown;
    query?: Record<string, string | number>;
    timeoutMs?: number;
  }
): Promise<ApiResult<T>> {
  const { method = "GET", lang, body, query, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const qs = query
    ? "?" +
      new URLSearchParams(
        Object.entries(query).map(([k, v]) => [k, String(v)])
      ).toString()
    : "";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}${qs}`, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        lang,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let data: T | null = null;
    try {
      data = (await res.json()) as T;
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

export const extractApiError = (data: unknown, fallback: string): string => {
  const body = data as ApiErrorBody | null;
  return body?.validationErrors?.[0]?.cause || body?.errorMessage || fallback;
};

/** Phone as E.164-ish: "+" followed by digits only. */
export const isValidPhone = (phone: string): boolean => /^\+\d{9,15}$/.test(phone);
