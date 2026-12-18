import { forwardRef, type ComponentPropsWithoutRef } from "react";

const Textarea = forwardRef<
  HTMLTextAreaElement,
  ComponentPropsWithoutRef<"textarea">
>(function Textarea({ className = "", ...props }, ref) {
  return (
    <textarea
      {...props}
      className={`text-area ${className}`}
      ref={ref}
    />
  );
});

export default Textarea;
