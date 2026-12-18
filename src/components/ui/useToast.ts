import { createContext, useContext } from "react";

export interface ToastMessage {
  tone: "success" | "info" | "warning" | "error";
  message: string;
  // Skip a second live announcement when the form already announces the error.
  announcedInline?: boolean;
}

type Notify = (toast: ToastMessage) => void;
export const ToastContext = createContext<Notify | null>(null);

export function useToast(): Notify {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast requires a ToastProvider.");
  return notify;
}
