import { useCallback, useEffect, useState, type ReactNode } from "react";
import { loginAccount, registerAccount } from "../data/authApi";
import type { AuthUser, LoginCredentials, RegistrationInput } from "../data/auth";
import { authExpiredEvent, clearAccessToken, restoreSession, storeAccessToken } from "../data/authSession";
import { AuthContext } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => restoreSession());
  useEffect(() => {
    function handleExpiredSession() { clearAccessToken(); setUser(null); }
    window.addEventListener(authExpiredEvent, handleExpiredSession);
    return () => window.removeEventListener(authExpiredEvent, handleExpiredSession);
  }, []);
  const signIn = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginAccount(credentials);
    if (!response.emailVerified) {
      clearAccessToken();
      setUser(null);
      return false;
    }
    setUser(storeAccessToken(response.token));
    return true;
  }, []);
  const signUp = useCallback(async (input: RegistrationInput) => {
    return registerAccount(input);
  }, []);
  const signOut = useCallback(() => { clearAccessToken(); setUser(null); }, []);
  return <AuthContext.Provider value={{ user, signIn, signUp, signOut }}>{children}</AuthContext.Provider>;
}
