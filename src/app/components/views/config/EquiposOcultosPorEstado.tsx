import { EyeOff } from "lucide-react";
import { EquiposEstadoSections } from "./EquiposEstadoSections";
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
      <EquiposEstadoSections
        sections={props.sections}
        hidden={true}
        renderEquipoCard={props.renderEquipoCard}
      />
    </div>
  );
}
