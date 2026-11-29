"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, LogOut, RefreshCw, UserCircle, X } from "lucide-react";
import type { RefObject } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import type { MainView } from "@/types/views";
import { MainNavigation } from "./MainNavigation";

type AppShellSidebarProps = {
  appVersion: string;
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  activeView: MainView;
  canWrite: boolean;
  isAdmin: boolean;
  showConfigViews: boolean;
  isConfigView: boolean;
  configMenuRef: RefObject<HTMLDivElement | null>;
  currentUser: { username: string; rol: string } | null;
  roleLabel: string;
  onToggleCollapsed: () => void;
  onCloseMobileMenu: () => void;
  onSelectView: (view: MainView) => void;
  onOpenSearch: () => void;
  onSetConfigViews: (open: boolean) => void;
  onReload: () => void;
  onLogout: () => void;
};

export function AppShellSidebar({
  appVersion,
  sidebarCollapsed,
  mobileMenuOpen,
  activeView,
  canWrite,
  isAdmin,
  showConfigViews,
  isConfigView,
  configMenuRef,
  currentUser,
  roleLabel,
  onToggleCollapsed,
  onCloseMobileMenu,
  onSelectView,
  onOpenSearch,
  onSetConfigViews,
  onReload,
  onLogout,
}: AppShellSidebarProps) {
  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCollapsedSidebar = !isMobileDrawer && sidebarCollapsed;

    return (
      <>
        <header
          className={`flex shrink-0 gap-2 bg-military-deep p-2 ${isCollapsedSidebar ? "flex-col" : "items-center"}`}
        >
          <div
            className={`flex min-w-0 flex-1 items-center gap-2 ${isCollapsedSidebar ? "justify-center" : ""}`}
          >
            <Image
              src="/assets/logo-deposito.png"
              alt="Logo Depósito"
              width={40}
              height={48}
              className="h-auto w-8 shrink-0"
            />
            {!isCollapsedSidebar ? (
              <div className="min-w-0 flex-1">
                <p className="text-[1rem] leading-tight font-semibold text-white">Depósito General</p>
                <p className="mt-1 text-[0.8rem] leading-normal text-military-border">
                  Grupo de Artillería N.º 1
                </p>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={isMobileDrawer ? onCloseMobileMenu : onToggleCollapsed}
            aria-label={
              isMobileDrawer ? "Cerrar menú" : isCollapsedSidebar ? "Expandir menú" : "Colapsar menú"
            }
            aria-expanded={isMobileDrawer ? undefined : !isCollapsedSidebar}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-white hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent"
          >
            {isMobileDrawer ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : isCollapsedSidebar ? (
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col">
          <MainNavigation
            activeView={activeView}
            canWrite={canWrite}
            isAdmin={isAdmin}
            showConfigViews={showConfigViews}
            isConfigView={isConfigView}
            configMenuRef={configMenuRef}
            collapsed={isCollapsedSidebar}
            onSelectView={(view) => {
              onSelectView(view);
              onCloseMobileMenu();
            }}
            onOpenSearch={() => {
              onOpenSearch();
              onCloseMobileMenu();
            }}
            onSetConfigViews={onSetConfigViews}
            embedded
          />
        </div>

        <footer className="shrink-0 border-t border-military-muted bg-military-deep p-2">
          <div className={isCollapsedSidebar ? "flex flex-col" : "flex items-center gap-1"}>
            <div
              className={`flex min-w-0 flex-1 items-center gap-2 p-1 ${isCollapsedSidebar ? "justify-center" : ""}`}
              title={isCollapsedSidebar ? `${currentUser?.username ?? "—"} · ${roleLabel}` : undefined}
            >
              <UserCircle className="h-6 w-6 shrink-0 text-military-border" aria-hidden="true" />
              <div className={isCollapsedSidebar ? "sr-only" : "min-w-0 break-words"}>
                <p className="text-[1rem] font-semibold text-white">
                  {currentUser?.username || "—"}
                </p>
                <p className="text-[0.8rem] text-military-border">{roleLabel}</p>
              </div>
            </div>
            <div className={isCollapsedSidebar ? "grid gap-1" : "flex shrink-0 gap-1"}>
              <button
                type="button"
                onClick={onReload}
                aria-label="Recargar"
                title="Recargar"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-[var(--radius-sm)] px-1 text-[0.8rem] text-white hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent"
              >
                <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-[var(--radius-sm)] px-1 text-[0.8rem] text-white hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
          {!isCollapsedSidebar ? (
            <p className="px-2 pt-1 text-[0.8rem] text-military-border">Versión: {appVersion}</p>
          ) : null}
        </footer>
      </>
    );
  };

  return (
    <>
      {/* Sidebar - Desktop Only (>= 900px) */}
      <nav
        aria-label="Menú principal"
        data-home-sidebar="true"
        className={`sticky top-0 z-[1200] hidden h-dvh shrink-0 flex-col border-r border-military-muted bg-military-nav transition-[width] duration-150 motion-reduce:transition-none min-[900px]:flex ${
          sidebarCollapsed ? "w-[72px]" : "w-[280px]"
        }`}
      >
        {renderSidebarContent(false)}
      </nav>

      {/* Drawer - Mobile Only (< 900px) */}
      <Dialog
        open={mobileMenuOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) onCloseMobileMenu();
        }}
      >
        <DialogContent
          variant="drawer-left"
          aria-label="Menú principal móvil"
          className="!w-[min(88vw,320px)] !overflow-hidden !bg-military-nav !p-0 !pb-[env(safe-area-inset-bottom)] !backdrop-blur-none"
        >
          <DialogTitle className="sr-only">Menú principal móvil</DialogTitle>
          <DialogDescription className="sr-only">
            Navegación principal del sistema de depósito
          </DialogDescription>
          {renderSidebarContent(true)}
        </DialogContent>
      </Dialog>
    </>
  );
}
