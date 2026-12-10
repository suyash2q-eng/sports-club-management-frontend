import { env } from "@/config/env";
import { ApiError } from "./errors";

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  if (env.authMode === "bearer") {
    const token = localStorage.getItem("matchday-token");
    if (token) headers.Authorization = `Bearer ${token}`;
  } else {
    const csrf = readCookie("csrftoken");
    if (csrf) headers["X-CSRFToken"] = csrf;
  }
  return headers;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  form?: URLSearchParams;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const method = options.method || "GET";
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), env.apiTimeout);
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...authHeaders(),
  };

  let body: BodyInit | undefined;
  if (options.form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = options.form.toString();
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers,
      body,
      credentials: "include",
      signal: controller.signal,
    });
    if (response.status === 204) return undefined as T;
    const raw = await response.text();
    let payload: unknown = null;
    if (raw) {
      try {
        payload = JSON.parse(raw);
      } catch {
        payload = raw;
      }
    }
    if (!response.ok) {
      const detail =
        payload && typeof payload === "object"
          ? ((payload as Record<string, unknown>).detail ??
            (payload as Record<string, unknown>).error ??
            (payload as Record<string, unknown>).message)
          : null;
      throw new ApiError(
        typeof detail === "string" && detail
          ? detail
          : `Request failed (${response.status}).`,
        response.status,
      );
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(
        "The request timed out. Check the API connection and try again.",
        408,
      );
    }
    throw new ApiError(
      "Could not reach the API. Check VITE_API_BASE_URL and your connection.",
      0,
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function requestCollection<T>(path: string): Promise<T[]> {
  const data = await request<T[] | { results: T[] }>(path);
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}
