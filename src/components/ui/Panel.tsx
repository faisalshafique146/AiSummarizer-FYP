import type { ComponentPropsWithoutRef } from "react";

function Panel({ className = "", ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      {...props}
      className={`panel ${className}`}
    />
  );
}

export default Panel;
