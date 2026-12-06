import { apiRequest } from "./api";
import type { LoginCredentials, LoginResponse, RegisterResponse, RegistrationInput } from "./auth";

export function loginAccount(credentials: LoginCredentials) {
  return apiRequest<LoginResponse>("/auth/login", { method: "POST", body: JSON.stringify(credentials) });
}
export function registerAccount(input: RegistrationInput) {
  return apiRequest<RegisterResponse>("/auth/register", { method: "POST", body: JSON.stringify(input) });
}

export function verifyEmailAddress(email: string, code: string) {
  return apiRequest<void>("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });
}

export function resendEmailVerification(email: string) {
  return apiRequest<void>("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
