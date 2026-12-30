import type { ReactNode } from 'react';

/**
 * Consistent page heading used by every page: large display title,
 * supporting description and optional actions on the right. The h1
 * is focusable so route changes can move focus to the new page.
 */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="border-b border-border-subtle">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-start justify-between gap-3 px-4 pt-7 pb-6 sm:px-8 lg:px-10 lg:pt-9">
        <div>
          <h1 tabIndex={-1} className="font-display text-[clamp(2.3rem,5vw,3.375rem)] leading-[1.12] font-light tracking-[-0.035em] text-text-primary">
            {title}
          </h1>
          {description && <p className="mt-2 text-base text-text-secondary">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2 sm:pt-3">{actions}</div>}
      </div>
    </div>
  );
}
