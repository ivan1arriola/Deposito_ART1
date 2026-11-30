import type { ReactNode } from "react";
import type { RecordatorioTarea } from "@/types/entities";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import type { TaskFilter, SoldadoRecordatorioWidgetProps } from "./types";
import { isTaskUrgent } from "./utils";
import { reminderPanelButtonClass } from "./reminder-panel.styles";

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
  const urgentCount = urgentPendingTasks.length;
  const completedCount = completedTasks.length;
  const activeList =
    filter === "HECHAS" ? completedTasks : filter === "URGENTES" ? urgentPendingTasks : pendingTasks;
  const visibleTasks = activeList.slice(0, isMobile ? 8 : 6);
  const hiddenCount = Math.max(0, activeList.length - visibleTasks.length);

  return (
    <div className="min-w-0 bg-military-surface p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-flex rounded-[var(--radius-xs)] bg-military-nav px-2 py-1 text-ui-aux font-semibold text-military-on-action">
            Widget institucional
          </span>
          <h3 className="mt-2 text-ui-h4 font-semibold text-military-deep">
            Recordatorios
          </h3>
          <p className="text-ui-aux font-normal text-military-muted">
            {urgentCount > 0
              ? `${urgentCount} urgente(s) para resolver hoy.`
              : `${pendingTasks.length} pendiente(s) en seguimiento.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onOpenConfig} className={reminderPanelButtonClass}>
            Config
          </button>
          <button type="button" onClick={closePanel} className={reminderPanelButtonClass}>
            Cerrar
          </button>
        </div>
      </div>

      {!composer ? (
        <>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilter("PENDIENTES")}
              aria-pressed={filter === "PENDIENTES"}
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-sm)] border px-3 py-2 text-ui-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none ${
                filter === "PENDIENTES"
                  ? "border-military-action bg-military-action text-military-on-action"
                  : "border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle"
              }`}
            >
              {`Pendientes (${pendingTasks.length})`}
            </button>
            <button
              type="button"
              onClick={() => setFilter("URGENTES")}
              aria-pressed={filter === "URGENTES"}
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-sm)] border px-3 py-2 text-ui-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none ${
                filter === "URGENTES"
                  ? "border-status-error bg-status-error text-military-on-action"
                  : "border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle"
              }`}
            >
              {`Urgentes (${urgentCount})`}
            </button>
            <button
              type="button"
              onClick={() => setFilter("HECHAS")}
              aria-pressed={filter === "HECHAS"}
              className={`inline-flex min-h-11 items-center rounded-[var(--radius-sm)] border px-3 py-2 text-ui-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none ${
                filter === "HECHAS"
                  ? "border-status-success bg-status-success text-military-on-action"
                  : "border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle"
              }`}
            >
              {`Hechas (${completedCount})`}
            </button>
          </div>

          <div
            className={`mt-3 overflow-y-auto overscroll-contain pr-1 ${isMobile ? "max-h-[46vh]" : "max-h-[38vh]"}`}
          >
            <div className="flex flex-col gap-2">
              {loading ? (
                <p className="text-ui-aux text-military-muted">Cargando tareas...</p>
              ) : null}
              {!loading && visibleTasks.length === 0 ? (
                <p className="rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-aux text-military-muted">
                  {filter === "HECHAS"
                    ? "No hay tareas hechas."
                    : filter === "URGENTES"
                      ? "No hay tareas urgentes."
                      : "No hay tareas pendientes."}
                </p>
              ) : null}

              {!loading
                ? visibleTasks.map((task) => {
                    const taskUrgent = isTaskUrgent(task, todayKey);
                    const isDone = task.completada;

                    return (
                      <div
                        key={task.tareaId}
                        className={`rounded-[var(--radius-sm)] border px-3 py-2 ${
                          taskUrgent && !isDone
                            ? "border-status-error bg-status-error-soft"
                            : "border-military-border bg-military-subtle"
                        }`}
                      >
                        <div className="flex flex-wrap items-start gap-2">
                          <div className="min-w-0 flex-1 basis-40">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-ui-base font-semibold ${
                                  taskUrgent && !isDone
                                    ? "text-status-error"
                                    : "text-military-deep"
                                } ${isDone ? "line-through" : ""}`}
                              >
                                {task.titulo}
                              </span>
                              <span
                                className={`inline-flex rounded-[var(--radius-xs)] px-2 py-1 text-ui-aux font-semibold ${
                                  task.prioridad === "URGENTE"
                                    ? "bg-status-error-soft text-status-error"
                                    : "border border-military-border bg-military-surface text-military-muted"
                                }`}
                              >
                                {task.prioridad === "URGENTE" ? "Urgente" : "Normal"}
                              </span>
                              {task.fechaLimite ? (
                                <span
                                  className={`inline-flex rounded-[var(--radius-xs)] border px-2 py-1 text-ui-aux font-normal ${
                                    taskUrgent && !isDone
                                      ? "border-status-error text-status-error"
                                      : "border-military-border text-military-muted"
                                  }`}
                                >
                                  {`Limite ${formatDateOnlyForDisplay(task.fechaLimite)}`}
                                </span>
                              ) : null}
                            </div>
                            {task.nota ? (
                              <p
                                className={`mt-1 text-ui-aux text-military-muted ${
                                  isDone ? "line-through" : ""
                                }`}
                              >
                                {task.nota}
                              </p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() => void onToggleTask(task.tareaId, !isDone)}
                            className={`inline-flex min-h-11 min-w-[88px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border px-3 py-2 text-ui-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none ${
                              isDone
                                ? "border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle"
                                : "border-military-action bg-military-action text-military-on-action hover:bg-military-nav"
                            }`}
                          >
                            {isDone ? "Reabrir" : "Hecha"}
                          </button>
                        </div>
                      </div>
                    );
                  })
                : null}

              {!loading && hiddenCount > 0 ? (
                <p className="text-ui-aux text-military-muted">
                  {`Mostrando ${visibleTasks.length} de ${activeList.length}. Ver el resto en Config.`}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onOpenComposer}
              className={`${reminderPanelButtonClass} w-full`}
            >
              Nueva tarea rapida
            </button>
            <button type="button" onClick={onOpenConfig} className={`${reminderPanelButtonClass} w-full`}>
              Ir a Recordatorios
            </button>
          </div>
        </>
      ) : null}

      {composer}
    </div>
  );
}
