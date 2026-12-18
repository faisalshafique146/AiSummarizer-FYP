import type { ComponentPropsWithoutRef } from "react";

const paths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6-6-6 6 6 6",
  document: "M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6M9 16h4",
  summary: "M5 6h14M5 12h10M5 18h6",
  check: "m5 12 4 4L19 6",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.2",
  warning: "M12 3 1.8 20.5h20.4L12 3Zm0 6v5m0 3v.2",
  error: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7v6m0 3v.2",
  close: "m6 6 12 12M6 18 18 6",
  focus: "M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 12h8",
} as const;

interface IconProps extends ComponentPropsWithoutRef<"svg"> { name: keyof typeof paths }

export default function Icon({ name, className = "", ...props }: IconProps) {
  return (
    <svg {...props} aria-hidden="true" className={`icon ${className}`} fill="none" viewBox="0 0 24 24">
      <path d={paths[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
