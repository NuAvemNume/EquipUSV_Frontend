import { authExpiredEvent, clearAccessToken, getAccessToken } from "./authSession";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api").replace(/\/$/, "");

async function errorMessage(response: Response) {
  let message = "Request failed (" + response.status + ")";
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null) {
      if ("detail" in body && typeof body.detail === "string") message = body.detail;
      else if ("message" in body && typeof body.message === "string") message = body.message;
      else if ("error" in body && typeof body.error === "string") message = body.error;
    }
  } catch { /* Keep the status-based message when the server does not return JSON. */ }
  return message;
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body) headers.set("Content-Type", "application/json");
  const token = getAccessToken();
  if (token) headers.set("Authorization", "Bearer " + token);
  const response = await fetch(apiBaseUrl + path, { ...options, headers });
  if (!response.ok) {
    const message = await errorMessage(response);
    if (response.status === 401 && !path.startsWith("/auth/")) {
      clearAccessToken();
      window.dispatchEvent(new Event(authExpiredEvent));
    }
    throw new Error(message);
  }
  if (response.status === 202 || response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
