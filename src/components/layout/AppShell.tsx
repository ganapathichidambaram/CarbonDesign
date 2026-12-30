import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/Button";
import { MobileNav, TopNav } from "./TopNav";
import { UserMenu } from "./UserMenu";
import type { PageId } from "@/lib/router";

/**
 * App frame: one sticky header row — product name (left), primary
 * navigation (centred), account menu (right) — over the page
 * content. No sidebar, no second nav row. The account menu holds
 * the appearance preference and the app's only Sign out action.
 * Styled globally in `src/index.css`.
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
    <div data-shell>
      <a
        data-skip-link
        href="#main"
        onClick={(e) => {
          // Hash routing owns the URL hash, so move focus manually instead of navigating.
          e.preventDefault();
          document.querySelector<HTMLElement>("#main h1")?.focus();
        }}
      >
        Skip to content
      </a>
      <header data-app-header>
        {/* Single header row: brand · centred nav · account menu */}
        <div>
          {/* Single mobile nav toggle — rendered once; CSS shows it only on small screens. */}
          <IconButton
            aria-label={mobileNav ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileNav}
            aria-controls="mobile-nav"
            data-mobile-toggle=""
            onClick={() => setMobileNav(!mobileNav)}
          >
            <Icon name={mobileNav ? "close" : "menu"} />
          </IconButton>
          <div data-brand>
            <span>IBM</span>
            <span>Carbon Workspace</span>
          </div>

          <TopNav page={page} sub={sub} onNavigate={navigate} />

          <UserMenu name={userName} email={userEmail} onSignOut={onSignOut} />
        </div>

        <div data-mobile-nav data-open={mobileNav}>
          <MobileNav page={page} sub={sub} onNavigate={navigate} />
        </div>
      </header>

      <main id="main">{children}</main>
    </div>
  );
}
