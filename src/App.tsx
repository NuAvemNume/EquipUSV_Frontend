import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { ToastProvider } from "./components/Toast";
import LoadingPage from "./pages/LoadingPage.tsx";

const Auth = lazy(() => import("./pages/Auth.tsx"));
const Catalog = lazy(() => import("./pages/Catalog.tsx"));
const Reservations = lazy(() => import("./pages/Reservations.tsx"));
const Administration = lazy(() => import("./pages/Administration.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

export default function App() {
  return (
    <ToastProvider>
      <Suspense fallback={<LoadingPage />}>
        <Routes>
          <Route path="/" element={<Auth />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/reservations" element={<Reservations />} />
          <Route path="/administration" element={<Administration />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </ToastProvider>
  );
}
