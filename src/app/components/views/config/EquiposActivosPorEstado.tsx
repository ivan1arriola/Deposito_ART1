import { Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { StateMessage } from "@/components/ui/StateMessage";
import { EquiposOrderDraftActions } from "./EquiposOrderDraftActions";
import type { EquiposConfigViewProps } from "./EquiposConfigViewProps";
import type { buildEquiposTipoSections } from "./buildEquiposTipoSections";

export function EquiposActivosPorEstado(
  props: Pick<
    EquiposConfigViewProps,
    | "equiposActivosEnPantalla"
    | "hasEquipoOrderDraftChanges"
    | "onSaveEquipoOrder"
    | "onResetEquipoOrderDraft"
    | "renderEquipoCard"
  > & { sections: ReturnType<typeof buildEquiposTipoSections> }
) {
  return (
    <div>
      <div className="flex flex-col gap-3 border-b border-military-border pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-ui-h4 font-semibold text-military-deep">
            <Check className="h-5 w-5 shrink-0 text-status-success" aria-hidden="true" />
            Activos en Hoja de Entrega
          </h3>
          <p className="text-ui-aux text-status-success">
            {props.equiposActivosEnPantalla.length} equipos visibles
          </p>
        </div>
        {props.equiposActivosEnPantalla.length > 0 && props.hasEquipoOrderDraftChanges ? (
          <EquiposOrderDraftActions
            saveLabel="Guardar Orden"
            onSave={props.onSaveEquipoOrder}
            onReset={props.onResetEquipoOrderDraft}
          />
        ) : null}
      </div>
      <div className="mt-4 space-y-6">
        {props.sections.map((section) => (
          <div key={`active-${section.key}`}>
            <h4 className="mb-2 flex items-center gap-2 text-ui-base font-semibold text-military-muted">
              {section.label}
              <Badge size="sm">{String(section.activeItems.length)}</Badge>
            </h4>
            {section.activeItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {section.activeItems.map((equipo) =>
                  props.renderEquipoCard(equipo, {
                    reorderableInActiveList: true,
                    orderGroupType: section.key,
                    orderIndex: section.activeOrderById.get(equipo.equipoId) ?? -1,
                    orderCount: section.activeItems.length,
                  })
                )}
              </div>
            ) : (
              <StateMessage>Ningún equipo activo en esta categoría.</StateMessage>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
