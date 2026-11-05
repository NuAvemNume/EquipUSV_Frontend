import { createContext, useContext } from "react";

export type Notify = (message: string) => void;

export const ToastContext = createContext<Notify>(() => undefined);

export function useToast() {
  return useContext(ToastContext);
}
