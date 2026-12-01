import { Check } from "lucide-react";
import { EquiposEstadoSections } from "./EquiposEstadoSections";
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
      <EquiposEstadoSections
        sections={props.sections}
        hidden={false}
        renderEquipoCard={props.renderEquipoCard}
      />
    </div>
  );
}
