import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { NAV_ENTRIES, type NavEntry, type PageId } from '@/lib/router';

/**
 * Primary navigation, rendered in the *same header row* as the
 * product name and account menu, centred between them. Direct
 * links plus dropdown menus; entries come from the page registry
 * in `src/lib/router.ts`, so adding a page there updates this nav.
 * `MobileNav` is the grouped panel shown under the header on
 * small screens.
 */

const linkClass = (active: boolean) =>
  cn(
    'flex h-full min-h-12 items-center gap-1.5 px-3 text-sm whitespace-nowrap transition-colors xl:px-4',
    active
      ? 'font-heading font-semibold text-text-primary shadow-[inset_0_-3px_var(--brand)]'
      : 'text-text-secondary hover:bg-layer-hover hover:text-text-primary',
  );

function isEntryActive(entry: NavEntry, page: PageId, sub?: string): boolean {
  if (entry.kind === 'link') return entry.page === page;
  return entry.children.some((child) => child.page === page && (child.sub ? sub === child.sub : child.page !== 'users' || !sub));
}

function NavDropdown({
  entry,
  page,
  sub,
  onNavigate,
}: {
  entry: Extract<NavEntry, { kind: 'menu' }>;
  page: PageId;
  sub?: string;
  onNavigate: (page: PageId, sub?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = isEntryActive(entry, page, sub);

  useEffect(() => {
    setOpen(false);
  }, [page, sub]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function focusItem(index: number) {
    const items = rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    items?.[index]?.focus();
  }

  function onMenuKeyDown(e: KeyboardEvent) {
    const items = rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    if (!items) return;
    const index = Array.from(items).indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusItem((index + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusItem((index - 1 + items.length) % items.length);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative h-full" onKeyDown={onMenuKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-current={active ? 'true' : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => focusItem(e.key === 'ArrowDown' ? 0 : entry.children.length - 1));
          }
        }}
        className={linkClass(active)}
      >
        {entry.label}
        <span className={cn('text-icon-secondary transition-transform', open && 'rotate-180')}>
          <Icon name="chevron" size={16} />
        </span>
      </button>
      {open && (
        <div role="menu" aria-label={entry.label} className="absolute top-full left-1/2 z-[var(--z-dialog)] w-60 -translate-x-1/2 border border-border-subtle bg-layer-01 py-2 shadow-[var(--shadow-overlay)]">
          {entry.children.map((child) => (
            <button
              key={`${child.page}-${child.sub ?? ''}`}
              type="button"
              role="menuitem"
              onClick={() => {
                onNavigate(child.page, child.sub);
                setOpen(false);
              }}
              className="flex min-h-11 w-full items-center gap-3 px-4 text-left transition-colors hover:bg-layer-hover"
            >
              <span className="text-icon-secondary">
                <Icon name={child.icon} />
              </span>
              <span className="font-heading text-sm font-semibold text-text-primary">{child.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Desktop nav — sits inline in the header row, centred between brand and account menu. */
export function TopNav({
  page,
  sub,
  onNavigate,
}: {
  page: PageId;
  sub?: string;
  onNavigate: (page: PageId, sub?: string) => void;
}) {
  return (
    <nav aria-label="Primary" className="hidden flex-1 items-stretch justify-center lg:flex">
      {NAV_ENTRIES.map((entry) =>
        entry.kind === 'link' ? (
          <button
            key={entry.page}
            type="button"
            aria-current={page === entry.page ? 'page' : undefined}
            onClick={() => onNavigate(entry.page)}
            className={linkClass(page === entry.page)}
          >
            {entry.label}
          </button>
        ) : (
          <NavDropdown key={entry.label} entry={entry} page={page} sub={sub} onNavigate={onNavigate} />
        ),
      )}
    </nav>
  );
}

/** Mobile nav — grouped links panel rendered under the header row on small screens. */
export function MobileNav({
  page,
  sub,
  onNavigate,
}: {
  page: PageId;
  sub?: string;
  onNavigate: (page: PageId, sub?: string) => void;
}) {
  return (
    <nav aria-label="Primary" className="border-t border-border-subtle px-2 py-2 lg:hidden">
      {NAV_ENTRIES.map((entry) =>
        entry.kind === 'link' ? (
          <button
            key={entry.page}
            type="button"
            aria-current={page === entry.page ? 'page' : undefined}
            onClick={() => onNavigate(entry.page)}
            className={cn('flex min-h-11 w-full items-center gap-3 px-4 text-left font-heading font-semibold', page === entry.page ? 'bg-layer-selected text-text-primary' : 'text-text-secondary')}
          >
            <Icon name={entry.icon} /> {entry.label}
          </button>
        ) : (
          <div key={entry.label} className="py-1">
            <p className="px-4 pt-2 pb-1 font-mono text-xs tracking-wide text-text-secondary">{entry.label.toUpperCase()}</p>
            {entry.children.map((child) => {
              const active = child.page === page && (child.sub ? sub === child.sub : child.page !== 'users' || !sub);
              return (
                <button
                  key={`${child.page}-${child.sub ?? ''}`}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onNavigate(child.page, child.sub)}
                  className={cn('flex min-h-11 w-full items-center gap-3 px-4 pl-8 text-left', active ? 'bg-layer-selected font-heading font-semibold text-text-primary' : 'text-text-secondary')}
                >
                  <Icon name={child.icon} /> {child.label}
                </button>
              );
            })}
          </div>
        ),
      )}
    </nav>
  );
}
