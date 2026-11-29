"use client";

import { Menu, Search } from "lucide-react";
import { AppShellBrand } from "./AppShellBrand";
import { NavigationIconButton } from "./navigation/NavigationIconButton";

type HomeMobileHeaderProps = {
  mobileMenuOpen: boolean;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
};

export function HomeMobileHeader({
  mobileMenuOpen,
  onOpenMenu,
  onOpenSearch,
}: HomeMobileHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex min-h-16 min-w-0 items-center gap-2 border-b border-military-muted bg-military-deep px-3 py-2 min-[900px]:hidden">
      <AppShellBrand />
      <div className="flex shrink-0 items-center gap-1">
        <NavigationIconButton
          aria-label="Buscar personal"
          onClick={onOpenSearch}
        >
          <Search className="h-6 w-6" aria-hidden="true" />
        </NavigationIconButton>
        <NavigationIconButton
          aria-label="Abrir menú"
          aria-expanded={mobileMenuOpen}
          aria-haspopup="dialog"
          onClick={onOpenMenu}
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </NavigationIconButton>
      </div>
    </header>
  );
}
