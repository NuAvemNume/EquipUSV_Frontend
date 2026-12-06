import { apiRequest } from "./api";

export interface GdprAgreement {
  version: string;
  url: string | null;
}

export function fetchCurrentGdprAgreement() {
  return apiRequest<GdprAgreement>("/gdpr/agreement");
}
