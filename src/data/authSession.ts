import type { AuthUser, UserRole } from "./auth";

const storageKey = "equipusv.accessToken";
export const authExpiredEvent = "equipusv:auth-expired";
interface TokenClaims { sub?: unknown; email?: unknown; role?: unknown; exp?: unknown; }

function decodeToken(token: string): AuthUser | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(normalized.padEnd(normalized.length + ((4 - normalized.length % 4) % 4), "="))) as TokenClaims;
    const role = claims.role;
    if (typeof claims.sub !== "string" || typeof claims.email !== "string" || (role !== "USER" && role !== "ADMIN")) return null;
    if (typeof claims.exp === "number" && claims.exp * 1000 <= Date.now()) return null;
    return { id: claims.sub, email: claims.email, role: role as UserRole };
  } catch { return null; }
}

export function getAccessToken() { return window.localStorage.getItem(storageKey); }
export function restoreSession(): AuthUser | null {
  const token = getAccessToken();
  if (!token) return null;
  const user = decodeToken(token);
  if (!user) window.localStorage.removeItem(storageKey);
  return user;
}
export function storeAccessToken(token: string) {
  const user = decodeToken(token);
  if (!user) throw new Error("The server returned an invalid or expired session.");
  window.localStorage.setItem(storageKey, token);
  return user;
}
export function clearAccessToken() { window.localStorage.removeItem(storageKey); }
