import { useCallback, useRef, useState, type PropsWithChildren } from "react";
import Toast from "./Toast";
import { ToastContext, type ToastMessage } from "./useToast";

export default function ToastProvider({ children }: PropsWithChildren) {
  const nextId = useRef(0);
  const [current, setCurrent] = useState<(ToastMessage & { id: number }) | null>(null);

  const notify = useCallback((toast: ToastMessage) => {
    setCurrent({ ...toast, id: ++nextId.current });
  }, []);

  const dismiss = useCallback(() => {
    setCurrent(null);
  }, []);

  return (
    <ToastContext value={notify}>
      {children}
      {current ? <Toast key={current.id} {...current} onDismiss={dismiss} /> : null}
    </ToastContext>
  );
}
