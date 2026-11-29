"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMediaQuery } from "@/app/hooks/useMediaQuery";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/Tooltip";
import type { MainView } from "@/types/views";
import { NavigationButton } from "./navigation/NavigationButton";
import { NavigationTree } from "./navigation/NavigationTree";
import { visibleNavigation } from "./navigation/navigation.tree";
import { NavigationIconButton } from "./navigation/NavigationIconButton";
import { highlightedNavigation, icons, navigationTree } from "./navigation/navigation.config";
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

  const permissions = { canWrite, isAdmin };
  const visibleNodes = visibleNavigation(navigationTree, permissions);
  const highlightedNodes = visibleNavigation([highlightedNavigation], permissions);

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

          <NavigationTree
            nodes={visibleNodes}
            activeView={activeView}
            collapsed={effectiveCollapsed}
            onSelectView={handleSelectView}
          />
        </div>
        {highlightedNodes.length > 0 ? (
          <div className="max-h-[40dvh] shrink-0 overflow-y-auto border-t border-military-muted p-2">
            <NavigationTree
              nodes={highlightedNodes}
              activeView={activeView}
              collapsed={effectiveCollapsed}
              onSelectView={handleSelectView}
            />
          </div>
        ) : null}
      </div>
    </TooltipProvider>
  );
}
