import { useEffect, useState } from "react";
import Icon from "./Icon";
import type { ToastMessage } from "./useToast";

const icons = {
  success: "check",
  info: "info",
  warning: "warning",
  error: "error",
} as const;

interface ToastProps extends ToastMessage {
  onDismiss: () => void;
}

export default function Toast({ message, onDismiss, tone, announcedInline }: ToastProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const urgent = tone === "error" || tone === "warning";

  useEffect(() => {
    if (hovered || focused) return;
    const timer = window.setTimeout(onDismiss, urgent ? 8000 : 4500);
    return () => { window.clearTimeout(timer); };
  }, [focused, hovered, onDismiss, urgent]);

  return (
    <div
      className={`toast toast-${tone}`}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") setHovered(true); }}
      onPointerLeave={() => { setHovered(false); }}
      onFocus={() => { setFocused(true); }}
      onBlur={() => { setFocused(false); }}
      onKeyDown={(event) => { if (event.key === "Escape") onDismiss(); }}
    >
      <span className="toast-icon" aria-hidden="true">
        <Icon name={icons[tone]} />
      </span>
      <p role={announcedInline ? undefined : urgent ? "alert" : "status"}>{message}</p>
      <button
        aria-label="Dismiss notification"
        className="toast-dismiss"
        onClick={onDismiss}
        type="button"
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
