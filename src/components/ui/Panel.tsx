import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconButton } from './Button';
import { Icon } from './Icon';

/**
 * Shared surfaces: Panel (card/section), Tag (status pill) and
 * Alert (inline notice). All colors come from semantic tokens, so
 * these look identical wherever they are used.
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
    <article className="min-h-[104px] border border-border-subtle bg-layer-01 p-4">
      <div className="flex items-center justify-between gap-2 text-text-secondary">
        <h2 className="text-sm">{label}</h2>
        {icon}
      </div>
      <p className="mt-2 font-display text-4xl leading-none font-light text-text-primary">{value}</p>
      {trend && <p className="mt-2 text-sm text-text-secondary">{trend}</p>}
    </article>
  );
}

export function Panel({
  id,
  title,
  description,
  actions,
  children,
  className,
}: {
  id?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={cn('scroll-mt-16 border border-border-subtle bg-layer-01', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle p-4">
          <div>
            {title && (
              <h2 id={headingId} className="text-xl leading-7 text-text-primary">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-sm text-text-secondary">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

type TagTone = 'success' | 'warning' | 'info' | 'neutral' | 'error';

const tagTones: Record<TagTone, string> = {
  success: 'bg-support-success-bg text-support-success',
  warning: 'bg-support-warning-bg text-text-warning',
  info: 'bg-support-info-bg text-text-link',
  neutral: 'bg-layer-02 text-text-secondary',
  error: 'bg-support-error-bg text-text-error',
};

export function Tag({ tone = 'neutral', children, dot = true }: { tone?: TagTone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs whitespace-nowrap', tagTones[tone])}>
      {dot && <span aria-hidden="true" className="size-2 rounded-full bg-current" />}
      {children}
    </span>
  );
}

type AlertTone = 'success' | 'warning' | 'info' | 'error';

const alertTones: Record<AlertTone, string> = {
  success: 'border-support-success bg-support-success-bg',
  warning: 'border-support-warning bg-support-warning-bg',
  info: 'border-support-info bg-support-info-bg',
  error: 'border-support-error bg-support-error-bg',
};

export function Alert({
  tone = 'info',
  children,
  onDismiss,
}: {
  tone?: AlertTone;
  children: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div className={cn('flex items-center justify-between gap-3 border-l-4 px-3 text-text-primary', alertTones[tone])}>
      <span role="status" className="py-2">
        {children}
      </span>
      {onDismiss && (
        <IconButton aria-label="Dismiss message" onClick={onDismiss}>
          <Icon name="close" />
        </IconButton>
      )}
    </div>
  );
}
