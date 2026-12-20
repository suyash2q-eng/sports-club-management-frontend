import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearAccessToken, request, setAccessToken } from "./httpClient";

function jsonResponse(status: number, payload: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(payload),
    json: async () => payload,
  } as Response;
}

describe("JWT HTTP client", () => {
  beforeEach(() => {
    clearAccessToken();
    vi.restoreAllMocks();
  });

  it("refreshes an expired access token once and retries with the new token", async () => {
    setAccessToken("expired-access-token");
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse(401, { detail: "expired" }))
      .mockResolvedValueOnce(jsonResponse(200, { csrfToken: "csrf-value" }))
      .mockResolvedValueOnce(
        jsonResponse(200, { access: "renewed-access-token", csrfToken: "csrf-value" }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { result: "private data" }));

    const response = await request<{ result: string }>("/private/");

    expect(response.result).toBe("private data");
    expect(fetchMock).toHaveBeenCalledTimes(4);
    const retryHeaders = fetchMock.mock.calls[3]?.[1]?.headers as Record<string, string>;
    expect(retryHeaders.Authorization).toBe("Bearer renewed-access-token");
  });

  it("does not attempt refresh for a request without an access token", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse(401, { detail: "unauthorized" }));

    await expect(request("/private/")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("clears the in-memory session when the refresh cookie is expired", async () => {
    setAccessToken("expired-access-token");
    const expired = vi.fn();
    window.addEventListener("matchday:auth-expired", expired);
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(jsonResponse(401, { detail: "expired" }))
      .mockResolvedValueOnce(jsonResponse(200, { csrfToken: "csrf-value" }))
      .mockResolvedValueOnce(jsonResponse(401, { detail: "refresh expired" }));

    await expect(request("/private/")).rejects.toMatchObject({ status: 401 });

    expect(expired).toHaveBeenCalledOnce();
    window.removeEventListener("matchday:auth-expired", expired);
  });
});
