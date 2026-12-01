"use client";

import { ClipboardList, Menu, Search } from "lucide-react";
import type { RecordatorioTarea } from "@/types/entities";
import { isTaskUrgent, todayIsoDate } from "./soldado-widget/utils";
import { AppShellBrand } from "./AppShellBrand";
import { NavigationIconButton } from "./navigation/NavigationIconButton";

type HomeMobileHeaderProps = {
  mobileMenuOpen: boolean;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenReminders?: (view: "recordatorios") => void;
  reminderTasks?: RecordatorioTarea[];
};

export function HomeMobileHeader({
  mobileMenuOpen,
  onOpenMenu,
  onOpenSearch,
  onOpenReminders,
  reminderTasks = [],
}: HomeMobileHeaderProps) {
  const pending = reminderTasks.filter((task) => !task.completada);
  const today = todayIsoDate();
  const urgent = pending.filter((task) => isTaskUrgent(task, today)).length;
  return (
    <header className="sticky top-0 z-40 flex min-h-16 min-w-0 items-center gap-2 border-b border-military-muted bg-military-deep px-3 py-2 min-[900px]:hidden">
      <AppShellBrand />
      <div className="flex shrink-0 items-center gap-1">
        <NavigationIconButton aria-label="Buscar personal" onClick={onOpenSearch}>
          <Search className="h-6 w-6" aria-hidden="true" />
        </NavigationIconButton>
        {onOpenReminders ? (
          <NavigationIconButton
            aria-label={`Recordatorios: ${pending.length} pendientes, ${urgent} urgentes`}
            onClick={() => onOpenReminders("recordatorios")}
            className="relative"
          >
            <ClipboardList className="h-6 w-6" aria-hidden="true" />
            {pending.length > 0 ? (
              <span
                aria-hidden="true"
                className={`absolute right-0 top-0 min-w-5 rounded-[var(--radius-xs)] px-1 text-ui-aux font-semibold ${urgent > 0 ? "bg-status-error text-military-on-action" : "bg-military-accent text-military-deep"}`}
              >
                {pending.length > 99 ? "99+" : pending.length}
              </span>
            ) : null}
          </NavigationIconButton>
        ) : null}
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
