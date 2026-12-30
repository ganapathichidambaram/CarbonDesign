import { useId, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';
import { IconButton } from './Button';

/**
 * Shared form primitives (Carbon-style underline fields).
 * Every field renders label + control + hint/error with the same
 * spacing, borders and focus treatment on every page.
 */

const controlClass =
  'min-h-11 w-full min-w-0 border-b border-border-strong bg-field-01 px-4 text-sm text-text-primary transition-colors placeholder:text-text-placeholder hover:bg-field-hover focus:border-b-2 focus:border-focus focus:bg-field-01 disabled:cursor-not-allowed disabled:bg-layer-02 disabled:text-text-disabled';
const labelClass = 'mb-2 block text-sm text-text-secondary';

function Hint({ id, error, helper }: { id: string; error?: string; helper?: string }) {
  if (!error && !helper) return null;
  return (
    <p id={id} role={error ? 'alert' : undefined} className={cn('mt-1 text-sm', error ? 'text-text-error' : 'text-text-secondary')}>
      {error || helper}
    </p>
  );
}

export type TextFieldProps = {
  label: string;
  name?: string;
  type?: string;
  placeholder?: string;
  helper?: string;
  error?: string;
  required?: boolean;
  defaultValue?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  autoComplete?: string;
  hideLabel?: boolean;
  className?: string;
};

export function TextField({
  label,
  name,
  type = 'text',
  placeholder,
  helper,
  error,
  required,
  defaultValue,
  value,
  onChange,
  autoComplete,
  hideLabel,
  className,
}: TextFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && visible ? 'text' : type}
          defaultValue={defaultValue}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete ?? (type === 'password' ? 'current-password' : type === 'email' ? 'email' : undefined)}
          aria-invalid={!!error}
          aria-describedby={error || helper ? `${id}-hint` : undefined}
          className={cn(controlClass, (isPassword || error) && 'pr-12', error && 'border-support-error focus:border-support-error')}
        />
        {isPassword && (
          <IconButton
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            className="absolute inset-y-0 right-0"
          >
            <Icon name="eye" />
            {visible && <span className="pointer-events-none absolute h-px w-5 -rotate-45 bg-current" />}
          </IconButton>
        )}
        {error && !isPassword && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
            <Icon name="invalid" />
          </span>
        )}
      </div>
      <Hint id={`${id}-hint`} error={error} helper={helper} />
    </div>
  );
}

export type SelectOption = string | { value: string; label: string };

export function SelectField({
  label,
  name,
  options,
  value,
  onChange,
  defaultValue,
  helper,
  error,
  hideLabel,
  className,
}: {
  label: string;
  name?: string;
  options: readonly SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  defaultValue?: string;
  helper?: string;
  error?: string;
  hideLabel?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : labelClass}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          defaultValue={defaultValue}
          onChange={(e) => onChange?.(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error || helper ? `${id}-hint` : undefined}
          className={cn(controlClass, 'appearance-none pr-9', error && 'border-support-error focus:border-support-error')}
        >
          {options.map((option) => {
            const normalized = typeof option === 'string' ? { value: option, label: option } : option;
            return (
              <option key={normalized.value} value={normalized.value}>
                {normalized.label}
              </option>
            );
          })}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-icon-secondary">
          <Icon name="chevron" />
        </span>
      </div>
      <Hint id={`${id}-hint`} error={error} helper={helper} />
    </div>
  );
}

export function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder,
  helper,
  error,
  maxLength,
  className,
}: {
  label: ReactNode;
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  helper?: string;
  error?: string;
  maxLength?: number;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={error || helper ? `${id}-hint` : undefined}
        className={cn(controlClass, 'min-h-[84px] py-3', error && 'border-support-error focus:border-support-error')}
      />
      <Hint id={`${id}-hint`} error={error} helper={helper} />
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min = 1,
  error,
  className,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className={cn('flex border-b border-border-strong bg-field-01 transition-colors hover:bg-field-hover focus-within:border-b-2 focus-within:border-focus', error && 'border-support-error')}>
        <input
          id={id}
          type="number"
          min={min}
          step={1}
          required
          value={value || ''}
          onChange={(e) => onChange(e.target.valueAsNumber || 0)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-hint` : undefined}
          className="min-h-11 w-full min-w-0 appearance-none bg-transparent px-4 text-sm text-text-primary [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <IconButton aria-label={`Decrease ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Icon name="minus" />
        </IconButton>
        <IconButton aria-label={`Increase ${label.toLowerCase()}`} className="border-l border-border-subtle" onClick={() => onChange(value + 1)}>
          <Icon name="plus" />
        </IconButton>
      </div>
      <Hint id={`${id}-hint`} error={error} />
    </div>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  hideLabel,
  ariaLabel,
  indeterminate,
}: {
  label?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hideLabel?: boolean;
  ariaLabel?: string;
  indeterminate?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  if (ref.current) ref.current.indeterminate = !!indeterminate;
  const input = (
    <input
      ref={ref}
      type="checkbox"
      className="size-4 shrink-0 accent-brand"
      checked={checked}
      aria-label={hideLabel ? ariaLabel : undefined}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
  if (hideLabel || !label) {
    return (
      <label className="grid size-11 cursor-pointer place-items-center">
        {input}
        {label && <span className="sr-only">{label}</span>}
      </label>
    );
  }
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-primary">
      {input}
      {label}
    </label>
  );
}

export function Radio({
  label,
  name,
  value,
  checked,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-primary">
      <input type="radio" name={name} value={value} className="size-4 shrink-0 accent-brand" checked={checked} onChange={() => onChange(value)} />
      {label}
    </label>
  );
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-11 items-center gap-3 text-sm text-text-primary">
      <span aria-hidden="true" className={cn('relative h-6 w-12 rounded-full transition-colors', checked ? 'bg-support-success' : 'bg-border-strong')}>
        <span
          className={cn(
            'absolute top-0.5 grid size-5 place-items-center rounded-full bg-text-on-color text-support-success transition-all',
            checked ? 'left-[26px]' : 'left-0.5',
          )}
        >
          {checked && <span className="text-xs">✓</span>}
        </span>
      </span>
      <span>
        {label} <span className="text-text-secondary">· {checked ? 'On' : 'Off'}</span>
      </span>
    </button>
  );
}
