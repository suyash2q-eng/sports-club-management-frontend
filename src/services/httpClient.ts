import { env } from "@/config/env";
import { ApiError } from "./errors";

let accessToken: string | null = null;
let csrfToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

export function clearAccessToken(): void {
  accessToken = null;
  csrfToken = null;
}

function isAuthenticationPath(path: string): boolean {
  return path.startsWith("/auth/");
}

function authHeaders(method: string): Record<string, string> {
  const headers: Record<string, string> = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const token = csrfToken || readCookie("csrftoken");
    if (token) headers["X-CSRFToken"] = token;
  }
  return headers;
}

async function jsonOrText(response: Response): Promise<unknown> {
  const raw = await response.text();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

export async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      if (!csrfToken) {
        const csrfResponse = await fetch(`${env.apiBaseUrl}/auth/csrf/`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        if (!csrfResponse.ok) return false;
        const csrfPayload = (await csrfResponse.json()) as { csrfToken?: string };
        csrfToken = csrfPayload.csrfToken || readCookie("csrftoken");
      }
      if (!csrfToken) return false;
      const response = await fetch(`${env.apiBaseUrl}/auth/token/refresh/`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: "{}",
      });
      if (response.status === 401 || response.status === 403) {
        clearAccessToken();
        window.dispatchEvent(new Event("matchday:auth-expired"));
        return false;
      }
      if (!response.ok) return false;
      const payload = (await response.json()) as {
        access?: string;
        csrfToken?: string;
      };
      if (!payload.access) return false;
      accessToken = payload.access;
      csrfToken = payload.csrfToken || csrfToken;
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  form?: URLSearchParams;
  retryAuth?: boolean;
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
    ...authHeaders(method),
  };

  let body: BodyInit | undefined;
  if (options.form) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = options.form.toString();
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const send = () =>
    fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: { ...headers, ...authHeaders(method) },
      body,
      credentials: "include",
      signal: controller.signal,
    });

  try {
    let response = await send();
    if (
      response.status === 401 &&
      options.retryAuth !== false &&
      accessToken &&
      !isAuthenticationPath(path) &&
      (await refreshAccessToken())
    ) {
      response = await send();
    }
    if (response.status === 204) return undefined as T;
    const payload = await jsonOrText(response);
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
