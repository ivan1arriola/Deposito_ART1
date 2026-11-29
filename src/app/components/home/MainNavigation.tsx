"use client";

import { ChevronLeft, ChevronRight, UserPlus } from "lucide-react";
import { useMediaQuery } from "@/app/hooks/useMediaQuery";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/Tooltip";
import type { MainView } from "@/types/views";
import { NavigationButton } from "./navigation/NavigationButton";
import { NavigationGroup } from "./navigation/NavigationGroup";
import { NavigationIconButton } from "./navigation/NavigationIconButton";
import {
  articuloViews,
  configViews,
  createViews,
  etiquetadoViews,
  icons,
  oficialesViews,
  personalViews,
  prestamosViews,
  stockViews,
  tallasResumenViews,
} from "./navigation/navigation.config";
import type { MainNavigationProps } from "./navigation/navigation.types";

export function MainNavigation({
  activeView,
  canWrite,
  isAdmin,
  onSelectView,
  onSetConfigViews,
  onOpenSearch,
  collapsed = false,
  onToggleCollapsed,
}: MainNavigationProps) {
  const isMobileViewport = useMediaQuery("(max-width: 899.95px)");
  const effectiveCollapsed = isMobileViewport ? false : collapsed;

  const isDashboardView = activeView === "dashboard";
  const filteredStockViews = stockViews.filter((equipo) => (equipo.writeOnly ? canWrite : true));
  const filteredPrestamosViews = prestamosViews.filter((equipo) =>
    equipo.writeOnly ? canWrite : true
  );
  const filteredCreateViews = createViews.filter((equipo) => (equipo.adminOnly ? isAdmin : true));
  const filteredArticuloViews = articuloViews.filter(
    (equipo) => (equipo.adminOnly ? isAdmin : true) && (equipo.writeOnly ? canWrite : true)
  );
  const filteredConfigViews = configViews.filter((equipo) => (equipo.adminOnly ? isAdmin : true));

  function closeAllMenus() {
    onSetConfigViews(false);
  }

  function handleSelectView(view: MainView) {
    closeAllMenus();
    onSelectView(view);
  }

  return (
    <TooltipProvider delayDuration={400}>
      <div
        className="flex min-h-0 w-full flex-1 flex-col"
        style={{
          fontFamily: 'var(--fuentePrincipal, "Helvetica Neue", Helvetica, Arial, sans-serif)',
        }}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin] [scrollbar-color:var(--military-600)_transparent]">
          {onToggleCollapsed && !isMobileViewport && (
            <div className={`mb-2 flex ${effectiveCollapsed ? "justify-center" : "justify-end"}`}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavigationIconButton
                    aria-label={effectiveCollapsed ? "Expandir menú" : "Colapsar menú"}
                    aria-expanded={!effectiveCollapsed}
                    onClick={onToggleCollapsed}
                  >
                    {effectiveCollapsed ? (
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    )}
                  </NavigationIconButton>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {effectiveCollapsed ? "Expandir menú" : "Colapsar menú"}
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          {onOpenSearch && (
            <Tooltip open={effectiveCollapsed ? undefined : false}>
              <TooltipTrigger asChild>
                <NavigationButton
                  collapsed={effectiveCollapsed}
                  aria-label="Buscar personal"
                  onClick={onOpenSearch}
                  className="border border-[var(--military-400)] bg-military-nav"
                >
                  {icons.search}
                  {!effectiveCollapsed && <span>Buscar personal</span>}
                </NavigationButton>
              </TooltipTrigger>
              <TooltipContent side="right">Buscar personal</TooltipContent>
            </Tooltip>
          )}

          <Tooltip open={effectiveCollapsed ? undefined : false}>
            <TooltipTrigger asChild>
              <NavigationButton
                active={isDashboardView}
                collapsed={effectiveCollapsed}
                aria-label="Página Principal"
                onClick={() => handleSelectView("dashboard")}
              >
                {icons.dashboard}
                {!effectiveCollapsed && <span>Página Principal</span>}
              </NavigationButton>
            </TooltipTrigger>
            <TooltipContent side="right">Página Principal</TooltipContent>
          </Tooltip>

          <NavigationGroup
            title="Personal"
            icon={icons.personal}
            collapsed={effectiveCollapsed}
            hasActiveChild={personalViews.some((equipo) => equipo.view === activeView)}
          >
            {personalViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Oficiales"
            icon={icons.oficiales}
            collapsed={effectiveCollapsed}
            hasActiveChild={oficialesViews.some((equipo) => equipo.view === activeView)}
          >
            {oficialesViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Stock"
            icon={icons.stock}
            collapsed={effectiveCollapsed}
            hasActiveChild={filteredStockViews.some((equipo) => equipo.view === activeView)}
          >
            {filteredStockViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Etiquetado"
            icon={icons.etiquetado}
            collapsed={effectiveCollapsed}
            hasActiveChild={etiquetadoViews.some((equipo) => equipo.view === activeView)}
          >
            {etiquetadoViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Resumen de tallas"
            icon={icons.resumen}
            collapsed={effectiveCollapsed}
            hasActiveChild={tallasResumenViews.some((equipo) => equipo.view === activeView)}
          >
            {tallasResumenViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Préstamos"
            icon={icons.prestamos}
            collapsed={effectiveCollapsed}
            hasActiveChild={filteredPrestamosViews.some((equipo) => equipo.view === activeView)}
          >
            {filteredPrestamosViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Artículos"
            icon={icons.stock}
            collapsed={effectiveCollapsed}
            hasActiveChild={filteredArticuloViews.some((equipo) => equipo.view === activeView)}
          >
            {filteredArticuloViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup
            title="Configuración"
            icon={icons.config}
            collapsed={effectiveCollapsed}
            hasActiveChild={filteredConfigViews.some((equipo) => equipo.view === activeView)}
          >
            {filteredConfigViews.map((equipo) => (
              <NavigationButton
                key={equipo.view}
                nested
                active={activeView === equipo.view}
                onClick={() => handleSelectView(equipo.view)}
              >
                {equipo.icon}
                <span className="min-w-0 break-words">{equipo.label}</span>
              </NavigationButton>
            ))}
          </NavigationGroup>

          <NavigationGroup title="Manuales" icon={icons.prestamos} collapsed={effectiveCollapsed}>
            <NavigationButton
              nested
              onClick={() =>
                window.open("/docs/manual-usuario-final.pdf", "_blank", "noopener,noreferrer")
              }
            >
              {icons.prestamos}
              <span className="min-w-0 break-words">Manual de Usuario Final</span>
            </NavigationButton>
            <NavigationButton
              nested
              onClick={() =>
                window.open(
                  "/docs/presentacion-producto-deposito-art1.pdf",
                  "_blank",
                  "noopener,noreferrer"
                )
              }
            >
              {icons.prestamos}
              <span className="min-w-0 break-words">Presentación del Producto</span>
            </NavigationButton>
          </NavigationGroup>
        </div>
        {canWrite ? (
          <div className="max-h-[40dvh] shrink-0 overflow-y-auto border-t border-military-muted p-2">
            <NavigationGroup
              title="Alta de personal"
              highlighted
              icon={<UserPlus className="h-5 w-5 shrink-0" aria-hidden="true" />}
              collapsed={effectiveCollapsed}
              hasActiveChild={filteredCreateViews.some((equipo) => equipo.view === activeView)}
            >
              {filteredCreateViews.map((equipo) => (
                <NavigationButton
                  key={equipo.view}
                  nested
                  active={activeView === equipo.view}
                  onClick={() => handleSelectView(equipo.view)}
                >
                  {equipo.icon}
                  <span className="min-w-0 break-words">{equipo.label}</span>
                </NavigationButton>
              ))}
            </NavigationGroup>
          </div>
        ) : null}
      </div>
    </TooltipProvider>
  );
}
