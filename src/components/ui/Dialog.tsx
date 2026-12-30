import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";
import { IconButton } from "./Button";

/**
 * Shared modal dialog: focus trap via native `<dialog>`, Escape and
 * backdrop-click to close, focus restored to the trigger on close.
 * Styled globally in `src/index.css` (element selectors).
 */
export function Dialog({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const element = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal();
    return () => {
      element?.close();
      previous?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div>
        <header>
          <h2 id={id}>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </header>
        <IconButton autoFocus aria-label="Close dialog" onClick={onClose}>
          <Icon name="close" />
        </IconButton>
        {children}
      </div>
    </dialog>
  );
}
