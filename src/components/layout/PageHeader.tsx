import type { ReactNode } from "react";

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
    <div data-page-header>
      <div>
        <div>
          <h1 tabIndex={-1}>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div>{actions}</div>}
      </div>
    </div>
  );
}
