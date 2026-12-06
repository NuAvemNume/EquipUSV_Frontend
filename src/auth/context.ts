import { createContext } from "react";
import type { AuthUser, LoginCredentials, RegistrationInput, RegisterResponse } from "../data/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  signIn: (credentials: LoginCredentials) => Promise<boolean>;
  signUp: (input: RegistrationInput) => Promise<RegisterResponse>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
