import type { ButtonHTMLAttributes } from "react";

/**
 * Shared button primitives. Variants and sizes are declared with
 * `data-variant` / `data-size` attributes and styled globally in
 * `src/index.css`, so buttons look identical everywhere without
 * per-component class names.
 */

type ButtonVariant = "primary" | "secondary" | "tertiary" | "ghost" | "danger" | "inverse";
type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} data-variant={variant} data-size={size} {...props} />;
}

export function IconButton({
  type = "button",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { size?: "sm" | "md" }) {
  return <button type={type} data-icon-only data-size={size} {...props} />;
}
