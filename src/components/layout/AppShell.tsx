import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/Button';
import { MobileNav, TopNav } from './TopNav';
import { UserMenu } from './UserMenu';
import type { PageId } from '@/lib/router';

/**
 * App frame: one sticky header row — product name (left), primary
 * navigation (centred), account menu (right) — over the page
 * content. No sidebar, no second nav row. The account menu holds
 * the appearance preference and the app's only Sign out action.
 */
export function AppShell({
  page,
  sub,
  onNavigate,
  userName,
  userEmail,
  onSignOut,
  children,
}: {
  page: PageId;
  sub?: string;
  onNavigate: (page: PageId, sub?: string) => void;
  userName?: string;
  userEmail?: string;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const [mobileNav, setMobileNav] = useState(false);

  function navigate(nextPage: PageId, nextSub?: string) {
    onNavigate(nextPage, nextSub);
    setMobileNav(false);
  }

  return (
    <div className="min-h-dvh bg-background font-sans text-sm text-text-primary">
      <a
        href="#main"
        onClick={(e) => {
          // Hash routing owns the URL hash, so move focus manually instead of navigating.
          e.preventDefault();
          document.querySelector<HTMLElement>('#main h1')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-[var(--z-dialog)] focus:bg-brand focus:p-3 focus:text-text-on-color"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-[var(--z-header)] bg-background shadow-[0_1px_0_var(--border-subtle)]">
        {/* Single header row: brand · centred nav · account menu */}
        <div className="flex min-h-12 items-stretch">
          {/* Single mobile nav toggle — rendered once; CSS hides it on desktop. */}
          <IconButton
            aria-label={mobileNav ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileNav}
            aria-controls="mobile-nav"
            className="size-12 self-center lg:hidden"
            onClick={() => setMobileNav(!mobileNav)}
          >
            <Icon name={mobileNav ? 'close' : 'menu'} />
          </IconButton>
          <div className="flex items-center gap-2 pr-2 pl-4 lg:pl-6">
            <span className="font-heading font-semibold whitespace-nowrap">IBM</span>
            <span className="truncate font-heading font-semibold">Carbon Workspace</span>
          </div>

          <TopNav page={page} sub={sub} onNavigate={navigate} />

          <UserMenu name={userName} email={userEmail} onSignOut={onSignOut} />
        </div>

        <div id="mobile-nav" className={mobileNav ? 'block lg:hidden' : 'hidden'}>
          <MobileNav page={page} sub={sub} onNavigate={navigate} />
        </div>
      </header>

      <main id="main" className="min-w-0">
        {children}
      </main>
    </div>
  );
}
