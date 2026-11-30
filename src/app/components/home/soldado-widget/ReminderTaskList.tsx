import type { RecordatorioTarea } from "@/types/entities";
import type { TaskFilter, SoldadoRecordatorioWidgetProps } from "./types";
import { ReminderTaskItem } from "./ReminderTaskItem";

type ReminderTaskListProps = {
  tasks: RecordatorioTarea[];
  filter: TaskFilter;
  todayKey: string;
  loading: boolean;
  isMobile: boolean;
  onToggleTask: SoldadoRecordatorioWidgetProps["onToggleTask"];
};

const emptyMessages = {
  HECHAS: "No hay tareas hechas.",
  URGENTES: "No hay tareas urgentes.",
  PENDIENTES: "No hay tareas pendientes.",
};

export function ReminderTaskList({
  tasks,
  filter,
  todayKey,
  loading,
  isMobile,
  onToggleTask,
}: ReminderTaskListProps) {
  const visibleTasks = tasks.slice(0, isMobile ? 8 : 6);

  return (
    <div
      className={`mt-3 overflow-y-auto overscroll-contain pr-1 ${isMobile ? "max-h-[46vh]" : "max-h-[38vh]"}`}
    >
      <div className="flex flex-col gap-2">
        {loading ? <p className="text-ui-aux text-military-muted">Cargando tareas...</p> : null}
        {!loading && visibleTasks.length === 0 ? (
          <p className="rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-aux text-military-muted">
            {emptyMessages[filter]}
          </p>
        ) : null}
        {!loading
          ? visibleTasks.map((task) => (
              <ReminderTaskItem
                key={task.tareaId}
                task={task}
                todayKey={todayKey}
                onToggleTask={onToggleTask}
              />
            ))
          : null}
        {!loading && tasks.length > visibleTasks.length ? (
          <p className="text-ui-aux text-military-muted">
            {`Mostrando ${visibleTasks.length} de ${tasks.length}. Ver el resto en Config.`}
          </p>
        ) : null}
      </div>
    </div>
  );
}
