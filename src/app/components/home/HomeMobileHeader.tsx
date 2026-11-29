"use client";

import Image from "next/image";
import { Menu, Search } from "lucide-react";
import type { MainView } from "@/types/views";

type HomeMobileHeaderProps = {
  appVersion: string;
  activeView: MainView;
  mobileMenuOpen: boolean;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
};

export function HomeMobileHeader({
  appVersion,
  activeView,
  mobileMenuOpen,
  onOpenSearch,
  onOpenMenu,
}: HomeMobileHeaderProps) {
  const buttonClass =
    "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-military-surface hover:bg-military-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-military-accent";
  return (
    <header className="sticky top-0 z-40 flex min-w-0 items-center gap-2 border-b border-military-nav bg-military-deep px-4 py-3 min-[900px]:hidden">
      <Image
        src="/assets/logo-deposito.png"
        alt="Escudo"
        width={32}
        height={32}
        className="h-8 w-8 shrink-0 object-contain"
      />
      <div className="min-w-0 flex-1">
        <h1 className="text-sm font-bold text-military-accent">DEPÓSITO GENERAL</h1>
        {activeView !== "personal" && (
          <p className="break-words text-xs text-military-border">
            Grupo &quot;Brigadier General Manuel Oribe&quot; de Artillería 105mm No. 1 · v
            {appVersion}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Buscar personal"
          className={buttonClass}
        >
          <Search className="h-6 w-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menú"
          aria-expanded={mobileMenuOpen}
          className={buttonClass}
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
