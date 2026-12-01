import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { EquiposActivosPorEstado } from "./EquiposActivosPorEstado";
import { EquiposAlfabeticoList } from "./EquiposAlfabeticoList";
import type { EquiposConfigViewProps } from "./EquiposConfigViewProps";
import { EquiposOcultosPorEstado } from "./EquiposOcultosPorEstado";
import { buildEquiposTipoSections } from "./buildEquiposTipoSections";

export function EquiposConfigView(props: EquiposConfigViewProps) {
  const [mode, setMode] = useState<"por_estado" | "alfabetico">("por_estado");
  const sections = buildEquiposTipoSections({
    tiposEquipo: props.tiposEquipo,
    equipos: props.equipos,
    activos: props.equiposActivosEnPantalla,
    inactivos: props.equiposInactivosEnPantalla,
  });

  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <ScreenHeader
          title="Catálogo de Equipos"
          description="Administra, edita y elimina equipos. Organiza su aparición en las hojas de entrega o matrices."
          actions={
            <Button variant="secondary" onClick={() => props.onNavigateView("tipos_equipo")}>
              Categorías y Tipos
            </Button>
          }
        />
        {!props.canWrite ? (
          <p className="mt-3 flex items-center gap-2 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-base text-military-deep">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            Modo de sólo lectura: no tienes permisos para modificar el catálogo.
          </p>
        ) : null}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={mode === "por_estado" ? "primary" : "secondary"}
              aria-pressed={mode === "por_estado"}
              onClick={() => setMode("por_estado")}
            >
              Vista por Estado de Hoja
            </Button>
            <Button
              variant={mode === "alfabetico" ? "primary" : "secondary"}
              aria-pressed={mode === "alfabetico"}
              onClick={() => setMode("alfabetico")}
            >
              Vista Alfabética (A-Z)
            </Button>
          </div>
          <p className="text-ui-aux text-military-muted">
            {mode === "por_estado"
              ? "Ordena equipos visibles y ocultos de manera independiente."
              : "Todos los equipos organizados por nombre."}
          </p>
        </div>
        <div className="mt-6 space-y-8">
          {mode === "alfabetico" ? (
            <EquiposAlfabeticoList sections={sections} renderEquipoCard={props.renderEquipoCard} />
          ) : (
            <>
              <EquiposActivosPorEstado {...props} sections={sections} />
              <EquiposOcultosPorEstado {...props} sections={sections} />
            </>
          )}
        </div>
      </article>
    </section>
  );
}
