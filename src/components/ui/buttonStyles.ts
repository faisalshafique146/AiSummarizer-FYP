export type ButtonVariant = "ghost" | "primary" | "secondary";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonStyleOptions { className?: string; size?: ButtonSize; variant?: ButtonVariant }

export function buttonStyles({ className = "", size = "md", variant = "primary" }: ButtonStyleOptions = {}): string {
  return `button button-${variant} button-${size} ${className}`;
}
