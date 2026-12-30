import { useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Icon } from "./Icon";
import { IconButton } from "./Button";

/**
 * Shared form primitives (Carbon-style underline fields).
 * Every field renders label + control + hint/error with the same
 * spacing, borders and focus treatment on every page. Styling lives
 * in `src/index.css` (element selectors + `data-field` wrapper).
 */

function Hint({ id, error, helper }: { id: string; error?: string; helper?: string }) {
  if (!error && !helper) return null;
  return (
    <p id={id} role={error ? "alert" : undefined}>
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
};

export function TextField({
  label,
  name,
  type = "text",
  placeholder,
  helper,
  error,
  required,
  defaultValue,
  value,
  onChange,
  autoComplete,
  hideLabel,
}: TextFieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  return (
    <div data-field>
      <label htmlFor={id} data-hidden={hideLabel || undefined}>
        {label}
      </label>
      <div data-field-control>
        <input
          id={id}
          name={name}
          type={isPassword && visible ? "text" : type}
          defaultValue={defaultValue}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={
            autoComplete ??
            (type === "password" ? "current-password" : type === "email" ? "email" : undefined)
          }
          aria-invalid={!!error}
          aria-describedby={error || helper ? `${id}-hint` : undefined}
          data-adorned={isPassword || error || undefined}
        />
        {isPassword && (
          <IconButton
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            data-field-adornment
          >
            <Icon name={visible ? "eyeOff" : "eye"} />
          </IconButton>
        )}
        {error && !isPassword && (
          <span data-field-invalid aria-hidden="true">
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
}) {
  const id = useId();
  return (
    <div data-field>
      <label htmlFor={id} data-hidden={hideLabel || undefined}>
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => onChange?.(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || helper ? `${id}-hint` : undefined}
      >
        {options.map((option) => {
          const normalized = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={normalized.value} value={normalized.value}>
              {normalized.label}
            </option>
          );
        })}
      </select>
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
}: {
  label: ReactNode;
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  helper?: string;
  error?: string;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div data-field>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={error || helper ? `${id}-hint` : undefined}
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
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  error?: string;
}) {
  const id = useId();
  return (
    <div data-field>
      <label htmlFor={id}>{label}</label>
      <div data-stepper>
        <input
          id={id}
          type="number"
          min={min}
          step={1}
          required
          value={value || ""}
          onChange={(e) => onChange(e.target.valueAsNumber || 0)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-hint` : undefined}
        />
        <IconButton
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          <Icon name="minus" />
        </IconButton>
        <IconButton
          aria-label={`Increase ${label.toLowerCase()}`}
          onClick={() => onChange(value + 1)}
        >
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
      checked={checked}
      aria-label={hideLabel ? ariaLabel : undefined}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
  if (hideLabel || !label) {
    return (
      <label data-check-box>
        {input}
        {label && <span data-hidden>{label}</span>}
      </label>
    );
  }
  return (
    <label data-check>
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
    <label data-check>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
      />
      {label}
    </label>
  );
}

export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span aria-hidden="true">
        <span>{checked && <Icon name="check" size={12} />}</span>
      </span>
      <span>
        {label} <span>· {checked ? "On" : "Off"}</span>
      </span>
    </button>
  );
}
