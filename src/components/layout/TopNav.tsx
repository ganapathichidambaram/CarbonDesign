import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { NAV_ENTRIES, type NavEntry, type PageId } from "@/lib/router";

/**
 * Primary navigation, rendered in the *same header row* as the
 * product name and account menu, centred between them. Direct
 * links plus dropdown menus; entries come from the page registry
 * in `src/lib/router.ts`, so adding a page there updates this nav.
 * `MobileNav` is the grouped panel shown under the header on
 * small screens. Styled globally in `src/index.css`.
 */

function isEntryActive(entry: NavEntry, page: PageId, sub?: string): boolean {
  if (entry.kind === "link") return entry.page === page;
  return entry.children.some(
    (child) =>
      child.page === page && (child.sub ? sub === child.sub : child.page !== "users" || !sub),
  );
}

function NavDropdown({
  entry,
  page,
  sub,
  onNavigate,
}: {
  entry: Extract<NavEntry, { kind: "menu" }>;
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
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function focusItem(index: number) {
    const items = rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    items?.[index]?.focus();
  }

  function onMenuKeyDown(e: KeyboardEvent) {
    const items = rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    if (!items) return;
    const index = Array.from(items).indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem((index + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem((index - 1 + items.length) % items.length);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} onKeyDown={onMenuKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-current={active ? "true" : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) {
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              focusItem(e.key === "ArrowDown" ? 0 : entry.children.length - 1),
            );
          }
        }}
      >
        {entry.label}
        <span>
          <Icon name="chevron" size={16} />
        </span>
      </button>
      {open && (
        <div role="menu" aria-label={entry.label}>
          {entry.children.map((child) => (
            <button
              key={`${child.page}-${child.sub ?? ""}`}
              type="button"
              role="menuitem"
              onClick={() => {
                onNavigate(child.page, child.sub);
                setOpen(false);
              }}
            >
              <span>
                <Icon name={child.icon} />
              </span>
              <span>{child.label}</span>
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
    <nav aria-label="Primary">
      {NAV_ENTRIES.map((entry) =>
        entry.kind === "link" ? (
          <button
            key={entry.page}
            type="button"
            aria-current={page === entry.page ? "page" : undefined}
            onClick={() => onNavigate(entry.page)}
          >
            {entry.label}
          </button>
        ) : (
          <NavDropdown
            key={entry.label}
            entry={entry}
            page={page}
            sub={sub}
            onNavigate={onNavigate}
          />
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
    <nav aria-label="Primary">
      {NAV_ENTRIES.map((entry) =>
        entry.kind === "link" ? (
          <button
            key={entry.page}
            type="button"
            aria-current={page === entry.page ? "page" : undefined}
            onClick={() => onNavigate(entry.page)}
          >
            <Icon name={entry.icon} /> {entry.label}
          </button>
        ) : (
          <div key={entry.label}>
            <p>{entry.label.toUpperCase()}</p>
            {entry.children.map((child) => {
              const active =
                child.page === page &&
                (child.sub ? sub === child.sub : child.page !== "users" || !sub);
              return (
                <button
                  key={`${child.page}-${child.sub ?? ""}`}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => onNavigate(child.page, child.sub)}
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
