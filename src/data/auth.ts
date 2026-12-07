export type UserRole = "USER" | "ADMIN";
export interface AuthUser { id: string; email: string; role: UserRole; }
export interface LoginCredentials { email: string; password: string; }
export interface RegistrationInput extends LoginCredentials { name: string; }
export interface LoginResponse { token: string; tokenType: string; emailVerified: boolean; }
export interface RegisterResponse { id: string; name: string; email: string; role: UserRole; emailVerified: boolean; }

export function isInstitutionalEmail(value: string) {
  const email = value.trim().toLowerCase();
  return email.endsWith("@usv.ro") || email.endsWith("@usm.ro") || email.endsWith("@student.usv.ro");
}
