import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireAuth({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/" replace state={{ from: location.pathname }} />;
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/catalog" replace />;
  if (!adminOnly && user.role === "ADMIN") return <Navigate to="/administration" replace />;
  return children;
}
