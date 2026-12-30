import type { ReactNode } from "react";
import { IconButton } from "./Button";
import { Icon } from "./Icon";

/**
 * Shared surfaces: Panel (card/section), StatCard (summary metric),
 * Tag (status pill) and Alert (inline notice). All styling lives in
 * `src/index.css` and is driven by semantic tokens, so these look
 * identical wherever they are used.
 */

/** Summary metric card used on dashboards (count + trend). */
export function StatCard({
  label,
  value,
  trend,
  icon,
}: {
  label: string;
  value: ReactNode;
  trend?: string;
  icon?: ReactNode;
}) {
  return (
    <article data-stat>
      <div>
        <h2>{label}</h2>
        {icon}
      </div>
      <p>{value}</p>
      {trend && <p>{trend}</p>}
    </article>
  );
}

export function Panel({
  id,
  title,
  description,
  actions,
  children,
}: {
  id?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section data-panel id={id} aria-labelledby={headingId}>
      {(title || actions) && (
        <header>
          <div>
            {title && <h2 id={headingId}>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

type TagTone = "success" | "warning" | "info" | "neutral" | "error";

export function Tag({
  tone = "neutral",
  children,
  dot = true,
}: {
  tone?: TagTone;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span data-tag data-tone={tone}>
      {dot && <span aria-hidden="true" />}
      {children}
    </span>
  );
}

type AlertTone = "success" | "warning" | "info" | "error";

export function Alert({
  tone = "info",
  children,
  onDismiss,
}: {
  tone?: AlertTone;
  children: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div data-alert data-tone={tone}>
      <span role="status">{children}</span>
      {onDismiss && (
        <IconButton aria-label="Dismiss message" onClick={onDismiss}>
          <Icon name="close" />
        </IconButton>
      )}
    </div>
  );
}
