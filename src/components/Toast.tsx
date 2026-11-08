import { useEffect, useState, type ReactNode } from "react";
import { ToastContext } from "./ToastContext";
import NotificationToast from "./design-system/NotificationToast";

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return undefined;
    const timeoutId = window.setTimeout(() => setMessage(""), 3600);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  return (
    <ToastContext.Provider value={setMessage}>
      {children}
      {message && <NotificationToast message={message} />}
    </ToastContext.Provider>
  );
}
