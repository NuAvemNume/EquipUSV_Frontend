export const reservationStatuses = ["CONFIRMED", "CANCELLED", "COMPLETED"] as const;
export type ReservationStatus = (typeof reservationStatuses)[number];
export interface Reservation {
  id: string;
  startDate: string;
  endDate: string;
  status: ReservationStatus;
  userId: string;
  equipmentId: string;
  equipmentName?: string;
  borrowerName?: string;
  gdprAgreementVersion?: string | null;
  gdprAcceptedAt?: string | null;
}
export interface ReservationInput {
  startDate: string;
  endDate: string;
  equipmentId: string;
  gdprAccepted: boolean;
  gdprAgreementVersion: string;
}
