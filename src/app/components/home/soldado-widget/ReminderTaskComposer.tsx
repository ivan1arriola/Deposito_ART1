import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { offsetIsoDate, todayIsoDate } from "./utils";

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
      <p className="text-ui-h4 font-semibold text-military-deep">Carga rapida</p>
      <div className="mt-2 flex flex-col gap-2">
        <Input
          type="text"
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          placeholder="Titulo"
          maxLength={140}
          aria-label="Título de tarea"
          className="min-w-0"
        />
        <Textarea
          value={nota}
          onChange={(event) => setNota(event.target.value)}
          placeholder="Nota breve"
          maxLength={2500}
          rows={2}
          aria-label="Nota breve"
          className="min-w-0"
        />
        <Input
          type="date"
          value={fechaLimite}
          onChange={(event) => setFechaLimite(event.target.value)}
          aria-label="Fecha límite"
          className="min-w-0"
        />
        <div className="flex flex-wrap gap-1.5">
          <Button variant="secondary" onClick={() => setFechaLimite(todayIsoDate())}>
            Hoy
          </Button>
          <Button variant="secondary" onClick={() => setFechaLimite(offsetIsoDate(1))}>
            Manana
          </Button>
          <Button variant="secondary" onClick={() => setFechaLimite(offsetIsoDate(7))}>
            +7 dias
          </Button>
          <Button variant="secondary" onClick={() => setFechaLimite("")}>
            Sin fecha
          </Button>
        </div>
        <Select
          aria-label="Prioridad de tarea"
          value={prioridad}
          onChange={(event) =>
            setPrioridad(event.target.value === "URGENTE" ? "URGENTE" : "NORMAL")
          }
          className="min-w-0"
        >
          <option value="NORMAL">Prioridad: Normal</option>
          <option value="URGENTE">Prioridad: Urgente</option>
        </Select>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            busy={saving}
            disabled={!canSubmit}
            onClick={() => void onSubmit()}
            className="w-full"
          >
            {saving ? "Guardando..." : "Guardar tarea"}
          </Button>
          <Button variant="secondary" onClick={onCancel} className="w-full">
            Cancelar
          </Button>
        </div>
      </div>
    </div>
  );
}
