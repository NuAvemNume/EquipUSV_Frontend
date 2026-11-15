import { apiRequest } from "./api";
import type { Reservation, ReservationInput, ReservationStatus } from "./reservations";

export function fetchMyReservations() { return apiRequest<Reservation[]>("/reservations/my"); }
export function fetchMyReservationHistory() { return apiRequest<Reservation[]>("/reservations/my/history"); }
export function fetchAllReservations() { return apiRequest<Reservation[]>("/reservations"); }
export function fetchAvailableEquipmentIds(startDate: string, endDate: string) {
  return apiRequest<string[]>(
    "/reservations/availability?startDate=" + encodeURIComponent(startDate) + "&endDate=" + encodeURIComponent(endDate),
  );
}
export function createReservation(input: ReservationInput) {
  return apiRequest<Reservation>("/reservations", { method: "POST", body: JSON.stringify(input) });
}
export function updateReservationStatus(id: string, status: ReservationStatus) {
  return apiRequest<Reservation>("/reservations/" + encodeURIComponent(id) + "/status?status=" + encodeURIComponent(status), { method: "PATCH" });
}
