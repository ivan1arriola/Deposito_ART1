import type { ReactNode } from "react";
import type { RecordatorioTarea } from "@/types/entities";
import { Button } from "@/components/ui/Button";
import type { TaskFilter, SoldadoRecordatorioWidgetProps } from "./types";
import { ReminderTaskList } from "./ReminderTaskList";

type ReminderTaskPanelProps = {
  pendingTasks: RecordatorioTarea[];
  completedTasks: RecordatorioTarea[];
  urgentPendingTasks: RecordatorioTarea[];
  filter: TaskFilter;
  todayKey: string;
  loading: boolean;
  isMobile: boolean;
  composer: ReactNode;
  setFilter: (filter: TaskFilter) => void;
  onToggleTask: SoldadoRecordatorioWidgetProps["onToggleTask"];
  onOpenConfig: () => void;
  onOpenComposer: () => void;
  closePanel: () => void;
};

export function ReminderTaskPanel({
  pendingTasks,
  completedTasks,
  urgentPendingTasks,
  filter,
  todayKey,
  loading,
  isMobile,
  composer,
  setFilter,
  onToggleTask,
  onOpenConfig,
  onOpenComposer,
  closePanel,
}: ReminderTaskPanelProps) {
  const groups = {
    PENDIENTES: { label: "Pendientes", tasks: pendingTasks },
    URGENTES: { label: "Urgentes", tasks: urgentPendingTasks },
    HECHAS: { label: "Hechas", tasks: completedTasks },
  };
  const urgentCount = urgentPendingTasks.length;

  return (
    <div className="min-w-0 bg-military-surface p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-flex rounded-[var(--radius-xs)] bg-military-nav px-2 py-1 text-ui-aux font-semibold text-military-on-action">
            Widget institucional
          </span>
          <h3 className="mt-2 text-ui-h4 font-semibold text-military-deep">Recordatorios</h3>
          <p className="text-ui-aux font-normal text-military-muted">
            {urgentCount > 0
              ? `${urgentCount} urgente(s) para resolver hoy.`
              : `${pendingTasks.length} pendiente(s) en seguimiento.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={onOpenConfig}>
            Config
          </Button>
          <Button variant="secondary" onClick={closePanel}>
            Cerrar
          </Button>
        </div>
      </div>

      {!composer ? (
        <>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(["PENDIENTES", "URGENTES", "HECHAS"] as const).map((key) => (
              <Button
                key={key}
                variant={filter === key ? "primary" : "secondary"}
                onClick={() => setFilter(key)}
                aria-pressed={filter === key}
              >
                {`${groups[key].label} (${groups[key].tasks.length})`}
              </Button>
            ))}
          </div>
          <ReminderTaskList
            tasks={groups[filter].tasks}
            filter={filter}
            todayKey={todayKey}
            loading={loading}
            isMobile={isMobile}
            onToggleTask={onToggleTask}
          />
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={onOpenComposer} className="w-full">
              Nueva tarea rapida
            </Button>
            <Button variant="secondary" onClick={onOpenConfig} className="w-full">
              Ir a Recordatorios
            </Button>
          </div>
        </>
      ) : null}

      {composer}
    </div>
  );
}
