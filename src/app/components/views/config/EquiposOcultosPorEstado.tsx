import { EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { StateMessage } from "@/components/ui/StateMessage";
import { EquiposOrderDraftActions } from "./EquiposOrderDraftActions";
import type { EquiposConfigViewProps } from "./EquiposConfigViewProps";
import type { buildEquiposTipoSections } from "./buildEquiposTipoSections";

export function EquiposOcultosPorEstado(
  props: Pick<
    EquiposConfigViewProps,
    | "equiposInactivos"
    | "equiposInactivosEnPantalla"
    | "hasEquipoInactivoOrderDraftChanges"
    | "onSaveEquipoInactivoOrder"
    | "onResetEquipoInactivoOrderDraft"
    | "renderEquipoCard"
  > & { sections: ReturnType<typeof buildEquiposTipoSections> }
) {
  return (
    <div className="border-t-2 border-dashed border-military-border pt-6">
      <div className="flex flex-col gap-3 border-b border-military-border pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-ui-h4 font-semibold text-military-deep">
            <EyeOff className="h-5 w-5 shrink-0 text-status-error" aria-hidden="true" />
            Ocultos de Hoja General
          </h3>
          <p className="text-ui-aux text-status-error">
            {props.equiposInactivos.length} equipos fuera de hoja
          </p>
        </div>
        {props.equiposInactivosEnPantalla.length > 0 && props.hasEquipoInactivoOrderDraftChanges ? (
          <EquiposOrderDraftActions
            saveLabel="Guardar Orden Inactivos"
            onSave={props.onSaveEquipoInactivoOrder}
            onReset={props.onResetEquipoInactivoOrderDraft}
          />
        ) : null}
      </div>
      <div className="mt-4 space-y-6">
        {props.sections.map((section) => (
          <div key={`inactive-${section.key}`}>
            <h4 className="mb-2 flex items-center gap-2 text-ui-base font-semibold text-military-muted">
              {`${section.label} (Ocultos)`}
              <Badge size="sm">{String(section.inactiveItems.length)}</Badge>
            </h4>
            {section.inactiveItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {section.inactiveItems.map((equipo) =>
                  props.renderEquipoCard(equipo, {
                    reorderableInActiveList: false,
                    reorderableInInactiveList: true,
                    orderGroupType: section.key,
                    orderIndex: section.inactiveOrderById.get(equipo.equipoId) ?? -1,
                    orderCount: section.inactiveItems.length,
                  })
                )}
              </div>
            ) : (
              <StateMessage>Ningún equipo oculto en esta categoría.</StateMessage>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
