import type { Equipment, EquipmentBatchInput, EquipmentInput } from "./equipment";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api").replace(/\/$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body: unknown = await response.json();
      if (typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string") {
        message = body.detail;
      } else if (typeof body === "object" && body !== null && "message" in body && typeof body.message === "string") {
        message = body.message;
      } else if (typeof body === "object" && body !== null && "error" in body && typeof body.error === "string") {
        message = body.error;
      }
    } catch {
      // Keep the status-based message when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function fetchEquipment() {
  return request<Equipment[]>("/equipment");
}

export function createEquipmentBatch(equipment: EquipmentBatchInput) {
  return request<Equipment[]>("/equipment/batch", {
    method: "POST",
    body: JSON.stringify(equipment),
  });
}

export function updateEquipment(id: string, equipment: EquipmentInput) {
  return request<Equipment>(`/equipment/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(equipment),
  });
}

export function deleteEquipment(id: string) {
  return request<void>(`/equipment/${encodeURIComponent(id)}`, { method: "DELETE" });
}
