"use client";

import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { StateMessage } from "@/components/ui/StateMessage";
import { formatUruguayanCi } from "@/lib/ci";
import { useRegistroPersonalOptions } from "./useRegistroPersonalOptions";
import type { RegistroPersonalSelectorProps } from "./RegistroPersonalSelectorProps";

export function RegistroPersonalSelector({
  personal,
  mandos,
  selectedCis,
  query,
  saving,
  onQueryChange,
  onToggle,
  onSelectAll,
  onClear,
}: RegistroPersonalSelectorProps) {
  const { options, visible } = useRegistroPersonalOptions(personal, mandos, query);
  const selected = new Set(selectedCis);

  return (
    <fieldset className="mt-3 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-3">
      <legend className="px-1 text-base font-semibold text-military-deep">Destinatarios</legend>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onSelectAll} disabled={saving || options.length === 0}>
          Seleccionar todos
        </Button>
        <Button variant="secondary" onClick={onClear} disabled={saving || selectedCis.length === 0}>
          Limpiar
        </Button>
      </div>
      <Input
        aria-label="Buscar destinatarios"
        value={query}
        disabled={saving}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Buscar por CI, apellidos o nombres"
        className="mt-2"
      />
      <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-[var(--radius-sm)] border border-military-border bg-military-surface p-2">
        {visible.length === 0 ? (
          <StateMessage>No hay personal para el filtro actual.</StateMessage>
        ) : (
          visible.map((persona) => {
            const checked = selected.has(persona.ci);
            return (
              <label
                key={persona.ci}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-ui-base text-military-deep ${
                  checked ? "bg-military-subtle font-semibold" : "hover:bg-military-subtle"
                }`}
              >
                <Checkbox
                  checked={checked}
                  disabled={saving}
                  onChange={() => onToggle(persona.ci)}
                />
                <span className="font-mono">{formatUruguayanCi(persona.ci)}</span>
                <span>{persona.label}</span>
              </label>
            );
          })
        )}
      </div>
    </fieldset>
  );
}
