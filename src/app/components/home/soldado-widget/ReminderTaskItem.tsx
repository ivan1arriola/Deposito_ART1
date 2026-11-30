import type { RecordatorioTarea } from "@/types/entities";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { SoldadoRecordatorioWidgetProps } from "./types";
import { isTaskUrgent } from "./utils";

type ReminderTaskItemProps = {
  task: RecordatorioTarea;
  todayKey: string;
  onToggleTask: SoldadoRecordatorioWidgetProps["onToggleTask"];
};

export function ReminderTaskItem({ task, todayKey, onToggleTask }: ReminderTaskItemProps) {
  const isDone = task.completada;
  const urgent = !isDone && isTaskUrgent(task, todayKey);
  const urgentPriority = task.prioridad === "URGENTE";

  return (
    <div
      className={`rounded-[var(--radius-sm)] border px-3 py-2 ${
        urgent
          ? "border-status-error bg-status-error-soft"
          : "border-military-border bg-military-subtle"
      }`}
    >
      <div className="flex flex-wrap items-start gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`break-words text-ui-base font-semibold ${urgent ? "text-status-error" : "text-military-deep"} ${isDone ? "line-through" : ""}`}
            >
              {task.titulo}
            </span>
            <Badge variant={urgentPriority ? "error" : "default"} size="sm">
              {urgentPriority ? "Urgente" : "Normal"}
            </Badge>
            {task.fechaLimite ? (
              <Badge variant={urgent ? "error" : "default"} size="sm">
                {`Limite ${formatDateOnlyForDisplay(task.fechaLimite)}`}
              </Badge>
            ) : null}
          </div>
          {task.nota ? (
            <p className={`mt-1 text-ui-aux text-military-muted ${isDone ? "line-through" : ""}`}>
              {task.nota}
            </p>
          ) : null}
        </div>
        <Button
          variant={isDone ? "secondary" : "primary"}
          onClick={() => void onToggleTask(task.tareaId, !isDone)}
          className="min-w-[88px] shrink-0"
        >
          {isDone ? "Reabrir" : "Hecha"}
        </Button>
      </div>
    </div>
  );
}
