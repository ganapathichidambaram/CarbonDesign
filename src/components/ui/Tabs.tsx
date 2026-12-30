import { useRef, type KeyboardEvent } from "react";

/**
 * Carbon-style tabs (underline indicator, automatic activation).
 * Pair with a `role="tabpanel"` element whose id follows
 * `${idPrefix}-panel-${tabId}` and aria-labelledby
 * `${idPrefix}-tab-${tabId}`. Styled globally in `src/index.css`.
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
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End")
      return;
    e.preventDefault();
    const index = tabs.findIndex((t) => t.id === activeId);
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown}>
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
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
