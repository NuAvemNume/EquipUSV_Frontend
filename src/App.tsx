import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { ToastProvider } from "./components/Toast";
import { AuthProvider } from "./auth/AuthContext";
import RequireAuth from "./auth/RequireAuth";
import LoadingPage from "./pages/LoadingPage.tsx";

const Auth = lazy(() => import("./pages/Auth.tsx"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail.tsx"));
const Catalog = lazy(() => import("./pages/Catalog.tsx"));
const Reservations = lazy(() => import("./pages/Reservations.tsx"));
const Administration = lazy(() => import("./pages/Administration.tsx"));
const Profile = lazy(() => import("./pages/Profile.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Suspense fallback={<LoadingPage />}>
          <Routes>
            <Route path="/" element={<Auth />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/catalog" element={<RequireAuth><Catalog /></RequireAuth>} />
            <Route path="/reservations" element={<RequireAuth><Reservations /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
            <Route path="/administration" element={<RequireAuth adminOnly><Administration /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </ToastProvider>
  );
}
