import { createContext } from "react";
import type { AuthUser, LoginCredentials, RegistrationInput } from "../data/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signUp: (input: RegistrationInput) => Promise<void>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
