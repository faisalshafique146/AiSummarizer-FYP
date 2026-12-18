import type { ReactNode } from "react";

interface AlertProps {
  children: ReactNode;
  className?: string;
  title?: string;
  tone?: "error" | "info";
}

function Alert({
  children,
  className = "",
  title,
  tone = "error",
}: AlertProps) {
  const toneClasses =
    tone === "error"
      ? "alert-error"
      : "alert-info";

  return (
    <div
      className={`alert ${toneClasses} ${className}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-1 text-current/80" : ""}>{children}</div>
    </div>
  );
}

export default Alert;
