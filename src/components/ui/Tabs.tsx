import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

/**
 * Carbon-style tabs (underline indicator, automatic activation).
 * Pair with a `role="tabpanel"` element whose id follows
 * `${idPrefix}-panel-${tabId}` and aria-labelledby
 * `${idPrefix}-tab-${tabId}`.
 */
export type TabItem = { id: string; label: string };

export function Tabs({
  idPrefix,
  label,
  tabs,
  activeId,
  onChange,
}: {
  idPrefix: string;
  label: string;
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const index = tabs.findIndex((t) => t.id === activeId);
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = tabs.length - 1;
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex overflow-x-auto border-b border-border-subtle">
      {tabs.map((tab, index) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cn(
              'min-h-11 shrink-0 px-4 text-sm whitespace-nowrap transition-colors',
              active
                ? 'font-heading font-semibold text-text-primary shadow-[inset_0_-3px_var(--brand)]'
                : 'text-text-secondary hover:bg-layer-hover hover:text-text-primary',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
