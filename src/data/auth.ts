export type UserRole = "USER" | "ADMIN";
export interface AuthUser { id: string; email: string; role: UserRole; }
export interface LoginCredentials { email: string; password: string; }
export interface RegistrationInput extends LoginCredentials { name: string; }
export interface LoginResponse { token: string; tokenType: string; }
export interface RegisterResponse { id: string; name: string; email: string; role: UserRole; }

export function isInstitutionalEmail(value: string) {
  const email = value.trim().toLowerCase();
  return email.endsWith("@usv.ro") || email.endsWith("@usm.ro");
}
