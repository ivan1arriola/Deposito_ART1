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
  metrics: {
    personalCount: number | null;
    oficialesSuboficialesCount: number | null;
    equiposCount: number | null;
    movimientosTotal: number | null;
  };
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
  metrics,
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
        <header className="flex shrink-0 flex-col gap-2 bg-military-deep p-3">
          <div className={`flex items-center gap-2 ${isCollapsedSidebar ? "justify-center" : ""}`}>
            <Image
              src="/assets/logo-deposito.png"
              alt="Logo Depósito"
              width={40}
              height={48}
              className="h-auto w-10 shrink-0"
            />
            {!isCollapsedSidebar ? (
              <div className="min-w-0 flex-1">
                <p className="text-[1.25rem] leading-tight font-semibold text-white">
                  Depósito General
                </p>
                <p className="mt-1 text-[0.8rem] leading-normal text-military-border">
                  Grupo &quot;Brigadier General Manuel Oribe&quot; de Artillería 105mm No. 1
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
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] text-white hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent"
          >
            {isMobileDrawer ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : isCollapsedSidebar ? (
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            )}
            {!isCollapsedSidebar ? (
              <span className="text-[0.8rem]">
                {isMobileDrawer ? "Cerrar menú" : "Colapsar menú"}
              </span>
            ) : null}
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-2">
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

          {!isCollapsedSidebar ? (
            <details className="mt-2 border-t border-military-muted px-2 py-2 text-white">
              <summary className="min-h-11 cursor-pointer py-2 text-[0.8rem] font-semibold focus-visible:outline-2 focus-visible:outline-military-accent">
                Resumen del sistema
              </summary>
              <dl className="grid grid-cols-2 gap-2 pb-2">
                {[
                  { label: "Subalternos", value: metrics.personalCount },
                  { label: "Oficiales/Sub", value: metrics.oficialesSuboficialesCount },
                  { label: "Equipos", value: metrics.equiposCount },
                  { label: "Movimientos", value: metrics.movimientosTotal },
                ].map(({ label, value }) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-[0.8rem] text-military-border">{label}</dt>
                    <dd className="text-[1rem] font-semibold tabular-nums">{value ?? "—"}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ) : null}
        </div>

        <footer className="shrink-0 border-t border-military-muted bg-military-deep p-2">
          <div
            className={`flex items-center gap-2 p-2 ${isCollapsedSidebar ? "justify-center" : ""}`}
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
          <div className={isCollapsedSidebar ? "grid gap-1" : "grid grid-cols-2 gap-1"}>
            <button
              type="button"
              onClick={onReload}
              aria-label="Recargar"
              title="Recargar"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-[var(--radius-sm)] px-1 text-[0.8rem] text-white hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent"
            >
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsedSidebar ? "Recargar" : null}
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-[var(--radius-sm)] px-1 text-[0.8rem] text-white hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsedSidebar ? "Cerrar sesión" : null}
            </button>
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
          className="w-[min(100vw,320px)] overflow-hidden !bg-military-nav !p-0 !pb-[env(safe-area-inset-bottom)] !backdrop-blur-none"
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
