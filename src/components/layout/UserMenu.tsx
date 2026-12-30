import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useTheme, type ThemePreference } from '@/theme/ThemeProvider';
import { Icon, type IconName } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';

/**
 * The single account control in the header (top right). It holds the
 * user's appearance preference — an icon-only System / Light / Dark
 * picker (users only ever see those three choices; the underlying
 * theme mapping is an implementation detail) — and Sign out.
 * There are no other sign-out buttons or theme selectors in the app.
 */
const appearanceOptions: Array<{ value: ThemePreference; label: string; icon: IconName }> = [
  { value: 'system', label: 'System', icon: 'monitor' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

export function UserMenu({ name, email, onSignOut }: { name?: string; email?: string; onSignOut: () => void }) {
  const { preference, setPreference } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Move focus into the menu (to the currently selected appearance)
  // when it opens, so keyboard users land on a menu item.
  useEffect(() => {
    if (!open) return;
    const target =
      menuRef.current?.querySelector<HTMLButtonElement>('[role="radio"][aria-checked="true"]') ??
      menuRef.current?.querySelector<HTMLButtonElement>('[role^="menuitem"]');
    target?.focus();
  }, [open]);

  // Selecting an appearance applies it immediately and keeps the
  // menu open, so the user can preview each choice without reopening.
  function choose(value: ThemePreference) {
    setPreference(value);
  }

  function onMenuKeyDown(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"], [role="radio"]') ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    e.preventDefault();
    const next = e.key === 'ArrowDown' ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    items[next]?.focus();
  }

  const initial = (name || email || 'U').charAt(0).toUpperCase();

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="flex min-h-12 items-center gap-2 px-3 transition-colors hover:bg-layer-hover"
      >
        <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-brand font-heading font-semibold text-text-on-color">
          {initial}
        </span>
        <span className="hidden max-w-40 truncate font-heading text-sm font-semibold text-text-primary sm:block">{name || email || 'Demo user'}</span>
        <span className={cn('text-icon-secondary transition-transform', open && 'rotate-180')}>
          <Icon name="chevron" size={16} />
        </span>
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKeyDown}
          className="absolute top-full right-0 z-[var(--z-dialog)] w-64 border border-border-subtle bg-layer-01 py-1 shadow-[var(--shadow-overlay)]"
        >
          {/* Identity is only repeated here when an email adds information
              beyond the name already shown on the trigger button. */}
          {email && (
            <div className="border-b border-border-subtle px-4 py-2.5">
              <p className="truncate text-sm font-heading font-semibold text-text-primary">{name || 'Demo user'}</p>
              <p className="truncate text-xs text-text-secondary">{email}</p>
            </div>
          )}

          {/* Icon-only appearance picker: System / Light / Dark. */}
          <div className="flex items-center gap-3 px-4 py-2.5">
            <span id="appearance-label" className="shrink-0 text-sm text-text-secondary">Appearance</span>
            <div
              role="radiogroup"
              aria-labelledby="appearance-label"
              className="flex flex-1 divide-x divide-border-subtle border border-border-subtle"
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                e.preventDefault();
                e.stopPropagation();
                const current = appearanceOptions.findIndex((o) => o.value === preference);
                const dir = e.key === 'ArrowRight' ? 1 : -1;
                const nextIndex = (current + dir + appearanceOptions.length) % appearanceOptions.length;
                choose(appearanceOptions[nextIndex].value);
                e.currentTarget.querySelectorAll<HTMLButtonElement>('button')?.[nextIndex]?.focus();
              }}
            >
              {appearanceOptions.map((option) => {
                const checked = preference === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    aria-label={option.label}
                    title={option.label}
                    onClick={() => choose(option.value)}
                    className={cn(
                      'grid h-10 flex-1 place-items-center transition-colors',
                      checked ? 'bg-brand text-text-on-color' : 'text-icon-secondary hover:bg-layer-hover',
                    )}
                  >
                    <Icon name={option.icon} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border-subtle py-1">
            <button
              type="button"
              role="menuitem"
              onClick={onSignOut}
              className="flex min-h-11 w-full items-center gap-3 px-4 text-left font-heading text-sm font-semibold text-text-primary transition-colors hover:bg-layer-hover"
            >
              <span className="text-icon-secondary">
                <Icon name="logout" size={16} />
              </span>
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
