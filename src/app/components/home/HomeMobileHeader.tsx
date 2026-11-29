"use client";

import { Menu, Search } from "lucide-react";
import { AppShellBrand } from "./AppShellBrand";

type HomeMobileHeaderProps = {
  mobileMenuOpen: boolean;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
};

const controlClass =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-white transition-colors duration-150 hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent motion-reduce:transition-none";

export function HomeMobileHeader({
  mobileMenuOpen,
  onOpenMenu,
  onOpenSearch,
}: HomeMobileHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex min-h-16 min-w-0 items-center gap-2 border-b border-military-muted bg-military-deep px-3 py-2 min-[900px]:hidden">
      <AppShellBrand />
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Buscar personal"
          onClick={onOpenSearch}
          className={controlClass}
        >
          <Search className="h-6 w-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Abrir menú"
          aria-expanded={mobileMenuOpen}
          aria-haspopup="dialog"
          onClick={onOpenMenu}
          className={controlClass}
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
