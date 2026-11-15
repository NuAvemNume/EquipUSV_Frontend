import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { loginAccount, registerAccount } from "../data/authApi";
import type { AuthUser, LoginCredentials, RegistrationInput } from "../data/auth";
import { authExpiredEvent, clearAccessToken, restoreSession, storeAccessToken } from "../data/authSession";

interface AuthContextValue {
  user: AuthUser | null;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signUp: (input: RegistrationInput) => Promise<void>;
  signOut: () => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => restoreSession());
  useEffect(() => {
    function handleExpiredSession() { clearAccessToken(); setUser(null); }
    window.addEventListener(authExpiredEvent, handleExpiredSession);
    return () => window.removeEventListener(authExpiredEvent, handleExpiredSession);
  }, []);
  const signIn = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginAccount(credentials);
    setUser(storeAccessToken(response.token));
  }, []);
  const signUp = useCallback(async (input: RegistrationInput) => {
    await registerAccount(input);
    const response = await loginAccount({ email: input.email, password: input.password });
    setUser(storeAccessToken(response.token));
  }, []);
  const signOut = useCallback(() => { clearAccessToken(); setUser(null); }, []);
  return <AuthContext.Provider value={{ user, signIn, signUp, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
