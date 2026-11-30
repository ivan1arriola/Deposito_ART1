import { ListChecks, ListPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";

type SoldierQuickActionsProps = {
  pendingCount: number;
  urgentCount: number;
  isMobile: boolean;
  onOpenTasks: () => void;
  onOpenComposer: () => void;
};

const statusByKind = {
  urgent: { caption: "Requiere atencion hoy", variant: "danger" },
  pending: { caption: "Hay tareas en seguimiento", variant: "primary" },
  empty: { caption: "Todo al dia", variant: "secondary" },
} as const;

export function SoldierQuickActions({
  pendingCount,
  urgentCount,
  isMobile,
  onOpenTasks,
  onOpenComposer,
}: SoldierQuickActionsProps) {
  const kind = urgentCount > 0 ? "urgent" : pendingCount > 0 ? "pending" : "empty";
  const status = statusByKind[kind];
  const headline =
    kind === "urgent"
      ? `${urgentCount} urgente(s)`
      : kind === "pending"
        ? `${pendingCount} pendiente(s)`
        : "Sin pendientes";

  return (
    <div
      className={`flex min-w-0 flex-col gap-2 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-3 shadow-[var(--shadow-sm)] ${
        isMobile ? "w-[186px]" : "w-[220px]"
      }`}
    >
      <div className="px-1">
        <p className="text-ui-aux font-normal text-military-muted">Panel Rápido</p>
        <p className="text-ui-base font-semibold text-military-deep">Acciones del widget</p>
      </div>
      <Button variant={status.variant} onClick={onOpenTasks} className="w-full">
        <ListChecks className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 text-left">
          <span className="block break-words">{headline}</span>
          <span className="block text-ui-aux font-normal">{status.caption}</span>
        </span>
      </Button>
      <Button onClick={onOpenComposer} className="w-full">
        <ListPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words text-left">Nueva tarea rápida</span>
      </Button>
    </div>
  );
}
