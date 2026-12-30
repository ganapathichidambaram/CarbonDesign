import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { IconButton } from './Button';

/**
 * Shared modal dialog: focus trap via native `<dialog>`, Escape and
 * backdrop-click to close, focus restored to the trigger on close.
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
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-[38rem] overflow-auto bg-layer-01 p-0 text-text-primary shadow-[var(--shadow-overlay)] backdrop:bg-overlay"
    >
      <div className="relative">
        <header className="px-5 pt-6 pb-4 sm:px-6">
          <h2 id={id} className="pr-12 text-2xl">
            {title}
          </h2>
          {subtitle && <p className="mt-2 text-sm text-text-secondary">{subtitle}</p>}
        </header>
        <IconButton autoFocus aria-label="Close dialog" onClick={onClose} className="absolute top-1 right-1">
          <Icon name="close" />
        </IconButton>
        {children}
      </div>
    </dialog>
  );
}
