import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "./ui";
import { ToastContext } from "./ToastContext";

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
      {message && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-60 flex max-w-sm items-start gap-3 rounded-2xl bg-slate-950 px-5 py-4 text-sm font-semibold text-white shadow-2xl"
        >
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-500">
            <Icon name="check" className="size-4" />
          </span>
          <div>
            {message}
            <p className="mt-1 text-xs font-normal text-slate-400">Your action has been recorded.</p>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
