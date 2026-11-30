import { offsetIsoDate, todayIsoDate } from "./utils";
import { reminderPanelButtonClass } from "./reminder-panel.styles";

type ReminderTaskComposerProps = {
  titulo: string;
  nota: string;
  fechaLimite: string;
  prioridad: "NORMAL" | "URGENTE";
  saving: boolean;
  canSubmit: boolean;
  setTitulo: (value: string) => void;
  setNota: (value: string) => void;
  setFechaLimite: (value: string) => void;
  setPrioridad: (value: "NORMAL" | "URGENTE") => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
};

export function ReminderTaskComposer({
  titulo,
  nota,
  fechaLimite,
  prioridad,
  saving,
  canSubmit,
  setTitulo,
  setNota,
  setFechaLimite,
  setPrioridad,
  onSubmit,
  onCancel,
}: ReminderTaskComposerProps) {
  return (
    <div className="mt-3 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-3">
      <p className="text-ui-h4 font-semibold text-military-deep">
        Carga rapida
      </p>
      <div className="mt-2 flex flex-col gap-2">
        <input
          type="text"
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          placeholder="Titulo"
          maxLength={140}
          aria-label="Título de tarea"
          className="min-h-11 w-full min-w-0 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus"
        />
        <textarea
          value={nota}
          onChange={(event) => setNota(event.target.value)}
          placeholder="Nota breve"
          maxLength={2500}
          rows={2}
          aria-label="Nota breve"
          className="min-h-11 w-full min-w-0 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus"
        />
        <input
          type="date"
          value={fechaLimite}
          onChange={(event) => setFechaLimite(event.target.value)}
          aria-label="Fecha límite"
          className="min-h-11 w-full min-w-0 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus"
        />
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFechaLimite(todayIsoDate())}
            className={reminderPanelButtonClass}
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => setFechaLimite(offsetIsoDate(1))}
            className={reminderPanelButtonClass}
          >
            Manana
          </button>
          <button
            type="button"
            onClick={() => setFechaLimite(offsetIsoDate(7))}
            className={reminderPanelButtonClass}
          >
            +7 dias
          </button>
          <button type="button" onClick={() => setFechaLimite("")} className={reminderPanelButtonClass}>
            Sin fecha
          </button>
        </div>
        <select
          aria-label="Prioridad de tarea"
          value={prioridad}
          onChange={(event) =>
            setPrioridad(event.target.value === "URGENTE" ? "URGENTE" : "NORMAL")
          }
          className="min-h-11 w-full min-w-0 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus"
        >
          <option value="NORMAL">Prioridad: Normal</option>
          <option value="URGENTE">Prioridad: Urgente</option>
        </select>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={() => void onSubmit()}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-sm)] bg-military-action px-3 py-2 text-ui-base font-semibold text-military-on-action transition-colors hover:bg-military-nav focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar tarea"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`${reminderPanelButtonClass} w-full`}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
