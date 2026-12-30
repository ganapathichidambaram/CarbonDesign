import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/**
 * Shared button primitives. All variants are token-driven, so a button
 * looks identical on the login page, in dialogs and in tables.
 */

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger' | 'inverse';
type ButtonSize = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-text-on-color hover:bg-brand-hover active:bg-brand-active disabled:bg-border-subtle disabled:text-text-disabled',
  secondary: 'border border-border-strong bg-layer-01 text-text-primary hover:bg-layer-hover active:bg-layer-active disabled:border-border-subtle disabled:text-text-disabled',
  tertiary: 'text-link hover:bg-layer-hover active:bg-layer-active disabled:text-text-disabled',
  ghost: 'text-text-primary hover:bg-layer-hover active:bg-layer-active disabled:text-text-disabled',
  danger: 'bg-support-error text-text-on-color hover:opacity-90 active:opacity-80 disabled:bg-border-subtle disabled:text-text-disabled',
  inverse: 'bg-background-inverse text-text-inverse hover:opacity-90 active:opacity-80 disabled:opacity-50',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-sm',
  lg: 'min-h-12 px-5 text-base',
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-heading font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:shrink-0',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({
  className,
  type = 'button',
  size = 'md',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { size?: 'sm' | 'md' }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-grid shrink-0 place-items-center text-icon-primary transition-colors hover:bg-layer-hover active:bg-layer-active disabled:cursor-not-allowed disabled:opacity-45',
        size === 'sm' ? 'size-9' : 'size-11',
        className,
      )}
      {...props}
    />
  );
}
