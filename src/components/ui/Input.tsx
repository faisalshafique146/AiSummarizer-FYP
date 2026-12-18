import { forwardRef, type ComponentPropsWithoutRef } from "react";

const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<"input">>(
  function Input({ className = "", ...props }, ref) {
    return (
      <input
        {...props}
        className={`text-input ${className}`}
        ref={ref}
      />
    );
  },
);

export default Input;
